
package com.polyglotmesh.backend.service;

import com.polyglotmesh.backend.dto.ExecutionResponse;
import org.springframework.stereotype.Service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

@Service
public class JavaExecutionService {

    public ExecutionResponse execute(String code) {

        long startTime = System.currentTimeMillis();

        Path tempDir = null;
        Process process = null;

        try {

            // Create temporary directory
            tempDir = Files.createTempDirectory("polyglot-java-");

            // Create Java source file
            Path javaFile = tempDir.resolve("Main.java");

            Files.writeString(
                    javaFile,
                    code,
                    StandardCharsets.UTF_8);

            Path outputFile = tempDir.resolve("output.txt");

            // Compile Java code
            ProcessBuilder compiler = new ProcessBuilder(
                    "javac",
                    "-encoding", "UTF-8",
                    "Main.java");

            compiler.directory(tempDir.toFile());
            compiler.redirectErrorStream(true);
            compiler.redirectOutput(outputFile.toFile());

            process = compiler.start();
            process.getOutputStream().close();

            if (!process.waitFor(30, TimeUnit.SECONDS)) {

                process.destroyForcibly();

                return new ExecutionResponse(
                        "",
                        "Compilation timed out.",
                        System.currentTimeMillis() - startTime,
                        false);
            }

            String compilerOutput = Files.readString(
                    outputFile,
                    StandardCharsets.UTF_8);

            if (process.exitValue() != 0) {

                return new ExecutionResponse(
                        "",
                        compilerOutput,
                        System.currentTimeMillis() - startTime,
                        false);
            }

            // Execute compiled Java program
            ProcessBuilder runner = new ProcessBuilder(
                    "java",
                    "-Xmx128m",
                    "-Dfile.encoding=UTF-8",
                    "-cp", ".",
                    "Main");

            runner.directory(tempDir.toFile());
            runner.redirectErrorStream(true);
            runner.redirectOutput(outputFile.toFile());

            process = runner.start();
            process.getOutputStream().close();

            if (!process.waitFor(10, TimeUnit.SECONDS)) {

                process.destroyForcibly();

                return new ExecutionResponse(
                        "",
                        "Execution timed out.",
                        System.currentTimeMillis() - startTime,
                        false);
            }

            String output = Files.readString(
                    outputFile,
                    StandardCharsets.UTF_8);

            boolean success = process.exitValue() == 0;

            return new ExecutionResponse(
                    success ? output : "",
                    success ? "" : output,
                    System.currentTimeMillis() - startTime,
                    success);

        } catch (Exception e) {

            return new ExecutionResponse(
                    "",
                    e.getMessage(),
                    System.currentTimeMillis() - startTime,
                    false);

        } finally {

            if (process != null && process.isAlive()) {
                process.destroyForcibly();
            }

            // Delete temporary files
            if (tempDir != null) {

                try (Stream<Path> paths = Files.walk(tempDir)) {

                    paths.sorted(Comparator.reverseOrder())
                            .forEach(path -> {
                                try {
                                    Files.deleteIfExists(path);
                                } catch (Exception ignored) {
                                }
                            });

                } catch (Exception ignored) {
                }
            }
        }
    }
}
