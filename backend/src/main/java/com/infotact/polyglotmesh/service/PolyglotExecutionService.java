package com.infotact.polyglotmesh.service;

import com.infotact.polyglotmesh.dto.CodeRequest;
import com.infotact.polyglotmesh.dto.CodeResponse;
import com.infotact.polyglotmesh.dto.InteropRequest;
import java.util.LinkedHashMap;
import jakarta.annotation.PostConstruct;
import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.Engine;
import org.graalvm.polyglot.PolyglotException;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.concurrent.*;

@Service
public class PolyglotExecutionService {

    private static final long TIMEOUT_SECONDS = 10;
    private final ScheduledExecutorService watchdogExecutor = Executors.newScheduledThreadPool(2);

    // Shared GraalVM Engine for sub-millisecond warm execution & code caching
    private final Engine sharedEngine = Engine.newBuilder()
            .option("engine.WarnInterpreterOnly", "false")
            .build();

    @PostConstruct
    public void warmUpRuntimes() {
        // Pre-warm Python and JS engines on server startup so first user request is instant
        try (Context ctx = Context.newBuilder("python", "js").engine(sharedEngine).build()) {
            ctx.eval("python", "1 + 1");
            ctx.eval("js", "1 + 1");
        } catch (Exception ignored) {
        }
    }

    public CodeResponse executeCode(CodeRequest request) {
        long startTime = System.currentTimeMillis();

        if (request.language() == null || request.code() == null || request.code().isBlank()) {
            return new CodeResponse("", "Validation Error: Language and code must not be empty.", 0);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        ByteArrayOutputStream errorStream = new ByteArrayOutputStream();

        Context context = Context.newBuilder(request.language())
                .engine(sharedEngine) // Uses the pre-warmed shared engine
                .allowAllAccess(false)
                .out(outputStream)
                .err(errorStream)
                .build();

        ScheduledFuture<?> timeoutTask = watchdogExecutor.schedule(() -> {
            try {
                context.close(true);
            } catch (Exception ignored) {
            }
        }, TIMEOUT_SECONDS, TimeUnit.SECONDS);

        try {
            context.eval(request.language(), request.code());
            timeoutTask.cancel(false);

            long executionTime = System.currentTimeMillis() - startTime;
            return new CodeResponse(outputStream.toString().trim(), "", executionTime);

        } catch (PolyglotException e) {
            timeoutTask.cancel(false);
            long executionTime = System.currentTimeMillis() - startTime;

            if (e.isCancelled()) {
                return new CodeResponse(
                        outputStream.toString().trim(),
                        "Sandbox Security Alert: Execution timed out after " + TIMEOUT_SECONDS + " seconds (Possible infinite loop detected).",
                        executionTime
                );
            }

            String detailedError = formatPolyglotError(e);
            return new CodeResponse(outputStream.toString().trim(), detailedError, executionTime);

        } catch (Exception e) {
            timeoutTask.cancel(false);
            long executionTime = System.currentTimeMillis() - startTime;
            return new CodeResponse("", "Sandbox Runtime Error: " + e.getMessage(), executionTime);
        } finally {
            try {
                context.close();
            } catch (Exception ignored) {
            }
        }
    }
    private String formatPolyglotError(PolyglotException e) {
        StringBuilder sb = new StringBuilder();
        sb.append("[Sandbox Exception] ").append(e.getMessage());
        if (e.getSourceLocation() != null) {
            sb.append("\n  --> Line ").append(e.getSourceLocation().getStartLine())
                    .append(", Column ").append(e.getSourceLocation().getStartColumn());
        }
        return sb.toString();
    }
    public CodeResponse runPolyglotMemoryAudit() {
        long startTime = System.currentTimeMillis();

        // Host Java HashMap created in JVM heap
        java.util.Map<String, Object> pricingContext = new java.util.HashMap<>();
        pricingContext.put("basePrice", 1000.0);
        pricingContext.put("demandMultiplier", 1.25);
        pricingContext.put("region", "IN-WEST");

        String pythonPricingEngine = """
                # Directly mutating Java HashMap in shared JVM memory (Zero Serialization)
                base = pricing_data.get('basePrice')
                mult = pricing_data.get('demandMultiplier')
                final_price = base * mult
                pricing_data.put('finalPrice', final_price)
                pricing_data.put('processedBy', 'GraalPy-Truffle-Engine')
                """;

        try (Context context = Context.newBuilder("python")
                .allowHostAccess(org.graalvm.polyglot.HostAccess.ALL) // Required for Java Map interop
                .build()) {

            // Bind Java HashMap directly into Python global scope
            context.getBindings("python").putMember("pricing_data", pricingContext);
            context.eval("python", pythonPricingEngine);

            long executionTime = System.currentTimeMillis() - startTime;
            String auditSummary = String.format(
                    "Polyglot Zero-Serialization Audit Passed!\n" +
                            "Shared Java HashMap State after Python Mutation:\n" +
                            "  • Region: %s\n" +
                            "  • Base Price: %.2f\n" +
                            "  • Demand Multiplier: %.2fx\n" +
                            "  • Calculated Final Price: %.2f\n" +
                            "  • Engine: %s",
                    pricingContext.get("region"),
                    pricingContext.get("basePrice"),
                    pricingContext.get("demandMultiplier"),
                    pricingContext.get("finalPrice"),
                    pricingContext.get("processedBy")
            );
            return new CodeResponse(auditSummary, "", executionTime);

        } catch (Exception e) {
            long executionTime = System.currentTimeMillis() - startTime;
            return new CodeResponse("", "Polyglot Audit Failed: " + e.getMessage(), executionTime);
        }
    }
    public CodeResponse executeCustomInterop(InteropRequest request) {
        long startTime = System.nanoTime();

        if (request == null || request.sharedState() == null || request.script() == null || request.script().isBlank()) {
            return new CodeResponse("", "Validation Error: sharedState JSON and Python script are required.", 0);
        }

        // Mutable JVM HashMap shared directly by reference with GraalPy (Zero-Serialization)
        Map<String, Object> liveJvmMap = new LinkedHashMap<>(request.sharedState());
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

        try (Context context = Context.newBuilder("python")
                .engine(sharedEngine)
                .allowHostAccess(HostAccess.ALL)
                .out(outputStream)
                .build()) {

            context.getBindings("python").putMember("jvm_map", liveJvmMap);
            context.eval("python", request.script());

            long execMs = Math.max(1, (System.nanoTime() - startTime) / 1_000_000);
            StringBuilder summary = new StringBuilder();
            String prints = outputStream.toString().trim();
            if (!prints.isEmpty()) {
                summary.append(prints).append("\n\n");
            }
            summary.append("Mutated JVM HashMap (Zero-Serialization Reference):\n");
            liveJvmMap.forEach((k, v) -> summary.append("  • ").append(k).append(": ").append(v).append("\n"));

            return new CodeResponse(summary.toString().trim(), "", execMs);

        } catch (PolyglotException e) {
            long execMs = Math.max(1, (System.nanoTime() - startTime) / 1_000_000);
            return new CodeResponse(outputStream.toString().trim(), formatPolyglotError(e), execMs);
        } catch (Exception e) {
            long execMs = Math.max(1, (System.nanoTime() - startTime) / 1_000_000);
            return new CodeResponse("", "Custom Interop Error: " + e.getMessage(), execMs);
        }
    }
}