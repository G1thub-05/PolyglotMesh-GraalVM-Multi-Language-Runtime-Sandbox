package com.infotact.polyglotmesh.service;

import com.infotact.polyglotmesh.dto.CodeRequest;
import com.infotact.polyglotmesh.dto.CodeResponse;
import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.PolyglotException;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.concurrent.*;

@Service
public class PolyglotExecutionService {

    private static final long TIMEOUT_SECONDS = 5;
    private final ScheduledExecutorService watchdogExecutor = Executors.newScheduledThreadPool(2);

    public CodeResponse executeCode(CodeRequest request) {
        long startTime = System.currentTimeMillis();

        if (request.language() == null || request.code() == null || request.code().isBlank()) {
            return new CodeResponse("", "Validation Error: Language and code must not be empty.", 0);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        ByteArrayOutputStream errorStream = new ByteArrayOutputStream();

        Context context = Context.newBuilder(request.language())
                .allowAllAccess(false) // Strictly blocks OS, file system, network, and host reflection
                .out(outputStream)
                .err(errorStream)
                .build();

        // Watchdog timer to forcefully cancel infinite loops after TIMEOUT_SECONDS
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
}