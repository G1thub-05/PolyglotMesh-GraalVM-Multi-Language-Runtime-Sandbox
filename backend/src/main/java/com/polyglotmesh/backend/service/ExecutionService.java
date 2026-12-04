
package com.polyglotmesh.backend.service;

import com.polyglotmesh.backend.dto.ExecutionRequest;
import com.polyglotmesh.backend.dto.ExecutionResponse;

import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.HostAccess;
import org.graalvm.polyglot.PolyglotException;
import org.graalvm.polyglot.io.IOAccess;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.*;

@Service
public class ExecutionService {

    private final JavaExecutionService javaExecutionService;

    public ExecutionService(JavaExecutionService javaExecutionService) {
        this.javaExecutionService = javaExecutionService;
    }

    public ExecutionResponse execute(ExecutionRequest request) {

        if (request == null ||
                request.getLanguage() == null ||
                request.getCode() == null ||
                request.getCode().isBlank()) {

            return new ExecutionResponse(
                    "", "Language and code are required.", 0, false);
        }

        String language = request.getLanguage()
                .trim()
                .toLowerCase(Locale.ROOT);

        String code = request.getCode();

        if (code.length() > 20000) {
            return new ExecutionResponse(
                    "", "Source code is too large.", 0, false);
        }

        if ("java".equals(language)) {
            return javaExecutionService.execute(code);
        }
        String runtime = switch (language) {
            case "python" -> "python";
            case "javascript", "js" -> "js";
            default -> null;
        };

        if (runtime == null) {
            return new ExecutionResponse(
                    "",
                    "Java execution requires a separate isolated runtime.",
                    0,
                    false);
        }

        long startTime = System.currentTimeMillis();

        ByteArrayOutputStream output = new ByteArrayOutputStream();

        ByteArrayOutputStream error = new ByteArrayOutputStream();

        ScheduledExecutorService timer = Executors.newSingleThreadScheduledExecutor();

        try (Context context = Context.newBuilder(runtime)
                .option("engine.WarnInterpreterOnly", "false")
                .allowAllAccess(false)
                .allowHostAccess(HostAccess.NONE)
                .allowHostClassLookup(name -> false)
                .allowIO(IOAccess.NONE)
                .allowCreateThread(false)
                .allowNativeAccess(false)
                .allowCreateProcess(false)
                .out(output)
                .err(error)
                .build()) {

            ScheduledFuture<?> timeout = timer.schedule(
                    () -> context.close(true),
                    30,
                    TimeUnit.SECONDS);

            try {

                context.eval(runtime, code);

                return new ExecutionResponse(
                        output.toString(StandardCharsets.UTF_8),
                        error.toString(StandardCharsets.UTF_8),
                        System.currentTimeMillis() - startTime,
                        true);

            } finally {
                timeout.cancel(false);
            }

        } catch (PolyglotException e) {

            String message = e.isCancelled()
                    ? "Execution timed out."
                    : e.getMessage();

            return new ExecutionResponse(
                    output.toString(StandardCharsets.UTF_8),
                    message,
                    System.currentTimeMillis() - startTime,
                    false);

        } catch (Exception e) {

            return new ExecutionResponse(
                    "",
                    e.getMessage(),
                    System.currentTimeMillis() - startTime,
                    false);

        } finally {
            timer.shutdownNow();
        }
    }
}
