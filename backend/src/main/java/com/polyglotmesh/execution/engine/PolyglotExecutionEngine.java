package com.polyglotmesh.execution.engine;

import java.time.Duration;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.Engine;
import org.graalvm.polyglot.EnvironmentAccess;
import org.graalvm.polyglot.HostAccess;
import org.graalvm.polyglot.PolyglotException;
import org.graalvm.polyglot.ResourceLimits;
import org.graalvm.polyglot.io.IOAccess;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;

import com.polyglotmesh.config.ExecutionProperties;
import com.polyglotmesh.constants.ExecutionStatus;
import com.polyglotmesh.execution.model.EngineResult;
import com.polyglotmesh.execution.model.ExecutionResourceMetrics;
import com.polyglotmesh.execution.sandbox.BoundedOutputStream;

import jakarta.annotation.PreDestroy;

@Component
public class PolyglotExecutionEngine {
    private static final Logger logger = LoggerFactory.getLogger(PolyglotExecutionEngine.class);
    private final ExecutionProperties properties;
    private final LanguageRegistry registry;
    private final Executor executor;
    private final Engine engine;
    private final ScheduledExecutorService timer;

    public PolyglotExecutionEngine(ExecutionProperties properties, LanguageRegistry registry,
            @Qualifier("guestExecutionExecutor") Executor executor) {
        this.properties = properties;
        this.registry = registry;
        this.executor = executor;
        this.engine = Engine.create();
        this.timer = java.util.concurrent.Executors.newSingleThreadScheduledExecutor(r -> {
            var thread = new Thread(r, "guest-timeouts");
            thread.setDaemon(true);
            return thread;
        });
    }

    public CompletableFuture<EngineResult> execute(String language, String code) {
        String id = registry.resolve(language);
        if (code == null || code.isBlank())
            throw new IllegalArgumentException("Code must not be empty.");
        if (code.length() > properties.maxCodeSize())
            throw new IllegalArgumentException("Code exceeds the configured size limit.");
        var contextRef = new AtomicReference<Context>();
        var resourceSnapshotRef = new AtomicReference<ExecutionResourceMetrics.Snapshot>();
        var timeoutRef = new AtomicReference<ScheduledFuture<?>>();
        var result = new CompletableFuture<EngineResult>();
        result.whenComplete((value, error) -> {
            var timeout = timeoutRef.get();
            if (timeout != null)
                timeout.cancel(false);
        });
        try {
            executor.execute(() -> {
                var stdout = new BoundedOutputStream(properties.maxOutputSize());
                var stderr = new BoundedOutputStream(properties.maxOutputSize());
                long started = System.nanoTime();
                var contextBuilder = Context.newBuilder(id)
                        .engine(engine)
                        .allowHostAccess(HostAccess.NONE)
                        .allowHostClassLookup(name -> false)
                        .allowHostClassLoading(false)
                        .allowIO(IOAccess.NONE)
                        .allowEnvironmentAccess(EnvironmentAccess.NONE)
                        .allowNativeAccess(false)
                        .allowCreateThread(false)
                        .allowCreateProcess(false)
                        .out(stdout).err(stderr);
                // TruffleRuby's embedded mode must not initialize native platform support
                // inside this restricted guest context. Ruby otherwise can fail during even
                // simple operations such as puts with an internal ShouldNotReachHere error.
                if (id.equals("ruby")) {
                    contextBuilder.allowExperimentalOptions(true)
                            .option("ruby.platform-native", "false");
                } else {
                    contextBuilder.resourceLimits(ResourceLimits.newBuilder()
                            .statementLimit(properties.maxStatements(), source -> true)
                            .build());
                }
                try (var context = contextBuilder.build()) {
                    contextRef.set(context);
                    if (result.isDone())
                        return;
                    // Graal language startup is runtime initialization, not guest execution time.
                    context.initialize(id);
                    if (result.isDone())
                        return;
                    started = System.nanoTime();
                    long executionStarted = started;
                    var resourceSnapshot = ExecutionResourceMetrics.start();
                    resourceSnapshotRef.set(resourceSnapshot);
                    timeoutRef.set(timer.schedule(() -> {
                        boolean timedOut = result.complete(
                                new EngineResult(ExecutionStatus.TIMEOUT, "", "Execution exceeded the time limit.",
                                        "Execution timed out after " + properties.timeoutMs() + " ms",
                                        elapsed(executionStarted))
                                        .withResourceMetrics(ExecutionResourceMetrics.finish(resourceSnapshot)));
                        var runningContext = contextRef.get();
                        if (timedOut && runningContext != null) {
                            try {
                                runningContext.close(true);
                            } catch (RuntimeException ignored) {
                            }
                        }
                    }, properties.timeoutMs(), TimeUnit.MILLISECONDS));
                    if (result.isDone())
                        return;
                    context.eval(id, code);
                    result.complete(new EngineResult(ExecutionStatus.SUCCESS, stdout.content(), stderr.content(), null,
                            elapsed(started))
                            .withResourceMetrics(ExecutionResourceMetrics.finish(resourceSnapshot)));
                } catch (PolyglotException ex) {
                    if (ex.isInternalError()) {
                        logger.error("Internal error while executing guest language '{}'", language, ex);
                    }
                    String message = ex.isInternalError()
                            ? "The runtime encountered an internal error while executing this code. Check the backend logs."
                            : safeMessage(ex.getMessage());
                    result.complete(new EngineResult(ExecutionStatus.ERROR, stdout.content(),
                            append(stderr.content(), message), message, elapsed(started))
                            .withResourceMetrics(ExecutionResourceMetrics.finish(resourceSnapshotRef.get())));
                } catch (RuntimeException ex) {
                    String message = safeMessage(ex.getMessage());
                    var failed = new EngineResult(ExecutionStatus.ERROR, stdout.content(),
                            append(stderr.content(), message), message, elapsed(started));
                    var resourceSnapshot = resourceSnapshotRef.get();
                    result.complete(resourceSnapshot == null ? failed
                            : failed.withResourceMetrics(ExecutionResourceMetrics.finish(resourceSnapshot)));
                } finally {
                    contextRef.set(null);
                }
            });
        } catch (java.util.concurrent.RejectedExecutionException ex) {
            result.completeExceptionally(new com.polyglotmesh.exception.CodeExecutionException(
                    "Execution capacity is full. Retry shortly."));
        }
        return result;
    }

    public String graalVersion() {
        return engine.getVersion();
    }

    @PreDestroy
    void stopTimer() {
        timer.shutdownNow();
        engine.close();
    }

    private static double elapsed(long started) {
        return Duration.ofNanos(System.nanoTime() - started).toNanos() / 1_000_000d;
    }

    private static String safeMessage(String message) {
        return message == null ? "Guest execution failed" : message.substring(0, Math.min(message.length(), 2000));
    }

    private static String append(String left, String right) {
        return left == null || left.isBlank() ? right : left + "\n" + right;
    }
}
