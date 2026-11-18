package com.infotact.polyglotmesh.service;

import com.infotact.polyglotmesh.dto.CodeRequest;
import com.infotact.polyglotmesh.dto.CodeResponse;
import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.PolyglotException;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;

@Service
public class PolyglotExecutionService {

    public CodeResponse executeCode(CodeRequest request) {
        long startTime = System.currentTimeMillis();

        // Output streams to capture print() or console.log()
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        ByteArrayOutputStream errorStream = new ByteArrayOutputStream();

        // Build a strictly sandboxed context
        try (Context context = Context.newBuilder(request.language())
                .allowAllAccess(false) // Blocks OS, network, and file system access
                .out(outputStream)
                .err(errorStream)
                .build()) {

            context.eval(request.language(), request.code());

            long executionTime = System.currentTimeMillis() - startTime;
            return new CodeResponse(outputStream.toString().trim(), "", executionTime);

        } catch (PolyglotException e) {
            long executionTime = System.currentTimeMillis() - startTime;
            // Capture syntax or execution errors gracefully
            return new CodeResponse(outputStream.toString().trim(), e.getMessage(), executionTime);
        } catch (Exception e) {
            long executionTime = System.currentTimeMillis() - startTime;
            return new CodeResponse("", "Internal Server Error: " + e.getMessage(), executionTime);
        }
    }
}