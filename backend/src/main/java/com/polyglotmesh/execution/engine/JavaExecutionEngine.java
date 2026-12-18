package com.polyglotmesh.execution.engine;

import com.polyglotmesh.config.ExecutionProperties;
import com.polyglotmesh.constants.ExecutionStatus;
import com.polyglotmesh.execution.model.EngineResult;
import com.polyglotmesh.execution.model.ExecutionResourceMetrics;
import com.sun.source.tree.*;
import com.sun.source.util.JavacTask;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import java.util.concurrent.TimeUnit;
import javax.lang.model.element.Modifier;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaCompiler;
import javax.tools.SimpleJavaFileObject;
import javax.tools.ToolProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;

/** Executes a deliberately small, single-file Java console subset. */
@Component
public class JavaExecutionEngine {
    private static final Set<String> OUTPUT_METHODS = Set.of(
            "System.out.print", "System.out.println", "System.out.printf");
    private static final Set<String> MATH_METHODS = Set.of(
            "Math.abs", "Math.max", "Math.min", "Math.round", "Math.ceil", "Math.floor", "Math.sqrt", "Math.pow");
    private static final Set<String> VARIABLE_TYPES = Set.of(
            "boolean", "byte", "short", "int", "long", "float", "double", "char", "String");
    private static final int MAX_AST_NODES = 4_000;

    private final ExecutionProperties properties;
    private final Executor executor;

    public JavaExecutionEngine(ExecutionProperties properties,
            @Qualifier("guestExecutionExecutor") Executor executor) {
        this.properties = properties;
        this.executor = executor;
    }

    public CompletableFuture<EngineResult> execute(String code) {
        var result = new CompletableFuture<EngineResult>();
        try {
            executor.execute(() -> result.complete(run(code)));
        } catch (java.util.concurrent.RejectedExecutionException ex) {
            result.completeExceptionally(new com.polyglotmesh.exception.CodeExecutionException(
                    "Execution capacity is full. Retry shortly."));
        }
        return result;
    }

    private EngineResult run(String code) {
		var resourceSnapshot = ExecutionResourceMetrics.start();
		return runMeasured(code).withResourceMetrics(ExecutionResourceMetrics.finish(resourceSnapshot));
	}

	private EngineResult runMeasured(String code) {
        long started = System.nanoTime();
        if (code == null || code.isBlank()) return failure("Java source must not be empty.", started);
        if (code.length() > properties.maxCodeSize()) return failure("Code exceeds the configured size limit.", started);

        JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
        if (compiler == null) return failure("Java execution requires a JDK with javac.", started);

        Path workDir = null;
        try {
            var diagnostics = new DiagnosticCollector<javax.tools.JavaFileObject>();
            var source = new SourceFile(code);
            var parseTask = (JavacTask) compiler.getTask(null, null, diagnostics,
                    List.of("--release", "21", "-proc:none"), null, List.of(source));
            CompilationUnitTree unit = parseTask.parse().iterator().next();
            new RestrictedJavaValidator().validate(unit);

            workDir = Files.createTempDirectory("polyglotmesh-java-");
            Path sourceFile = workDir.resolve("Main.java");
            Path classesDir = workDir.resolve("classes");
            Files.createDirectory(classesDir);
            Files.writeString(sourceFile, code, StandardCharsets.UTF_8);

            var compilerOutput = new ByteArrayOutputStream();
            int compileExit = compiler.run(null, compilerOutput, compilerOutput,
                    "--release", "21", "-proc:none", "-d", classesDir.toString(), sourceFile.toString());
            if (compileExit != 0) {
                String detail = limit(compilerOutput.toString(StandardCharsets.UTF_8));
                String message = detail.isBlank() ? "Java compilation failed." : detail;
                return new EngineResult(ExecutionStatus.ERROR, "", message, "Java compilation failed", elapsed(started));
            }

            long remainingMs = properties.timeoutMs() - (long) elapsed(started);
            if (remainingMs <= 0) return timeout(started);
            var javaCommand = Path.of(System.getProperty("java.home"), "bin",
                    System.getProperty("os.name").toLowerCase().contains("win") ? "java.exe" : "java");
            var process = new ProcessBuilder(javaCommand.toString(), "-Xms16m", "-Xmx64m",
                    "-XX:ActiveProcessorCount=1", "-cp", classesDir.toString(), "Main")
                    .directory(workDir.toFile())
                    .start();
            var stdout = new StreamCapture(process.getInputStream(), properties.maxOutputSize());
            var stderr = new StreamCapture(process.getErrorStream(), properties.maxOutputSize());
            boolean finished = process.waitFor(remainingMs, TimeUnit.MILLISECONDS);
            if (!finished) {
                process.descendants().forEach(ProcessHandle::destroyForcibly);
                process.destroyForcibly();
                process.waitFor(1, TimeUnit.SECONDS);
                stdout.join();
                stderr.join();
                return timeout(started);
            }
            stdout.join();
            stderr.join();
            String out = stdout.text();
            String err = stderr.text();
            if (process.exitValue() != 0) {
                String message = err.isBlank() ? "Java program exited with code " + process.exitValue() : err;
                return new EngineResult(ExecutionStatus.ERROR, out, err, limit(message), elapsed(started));
            }
            return new EngineResult(ExecutionStatus.SUCCESS, out, err, null, elapsed(started));
        } catch (RestrictedCodeException ex) {
            return failure(ex.getMessage(), started);
        } catch (StackOverflowError ex) {
            return failure("Java source nesting is too deep for the restricted runner.", started);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return failure("Java execution was interrupted.", started);
        } catch (Exception ex) {
            String message = ex.getMessage() == null ? "Java execution failed." : ex.getMessage();
            return failure(limit(message), started);
        } finally {
            if (workDir != null) deleteTree(workDir);
        }
    }

    private EngineResult timeout(long started) {
        String message = "Java execution timed out after " + properties.timeoutMs() + " ms";
        return new EngineResult(ExecutionStatus.TIMEOUT, "", message, message, elapsed(started));
    }

    private EngineResult failure(String message, long started) {
        return new EngineResult(ExecutionStatus.ERROR, "", message, message, elapsed(started));
    }

    private String limit(String text) {
        if (text == null) return "";
        return text.substring(0, Math.min(text.length(), properties.maxOutputSize()));
    }

    private static double elapsed(long started) {
        return TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started);
    }

    private static void deleteTree(Path root) {
        try (var paths = Files.walk(root)) {
            paths.sorted(java.util.Comparator.reverseOrder()).forEach(path -> {
                try { Files.deleteIfExists(path); } catch (IOException ignored) { }
            });
        } catch (IOException ignored) { }
    }

    private static final class SourceFile extends SimpleJavaFileObject {
        private final String source;
        private SourceFile(String source) { super(URI.create("string:///Main.java"), Kind.SOURCE); this.source = source; }
        @Override public CharSequence getCharContent(boolean ignoreEncodingErrors) { return source; }
    }

    private static final class StreamCapture {
        private final ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        private final Thread reader;
        private StreamCapture(InputStream stream, int limit) {
            reader = Thread.ofVirtual().start(() -> {
                byte[] buffer = new byte[1024];
                int total = 0;
                try (stream) {
                    int read;
                    while ((read = stream.read(buffer)) != -1) {
                        int accepted = Math.min(read, Math.max(0, limit - total));
                        if (accepted > 0) bytes.write(buffer, 0, accepted);
                        total += accepted;
                    }
                } catch (IOException ignored) { }
            });
        }
        private void join() throws InterruptedException { reader.join(1000); }
        private String text() { return bytes.toString(StandardCharsets.UTF_8); }
    }

    private static final class RestrictedCodeException extends RuntimeException {
        private RestrictedCodeException(String message) { super(message); }
    }

    private static final class RestrictedJavaValidator {
        private int nodes;

        private void validate(CompilationUnitTree unit) {
            if (unit.getPackageName() != null || !unit.getImports().isEmpty()) reject("Package and import declarations are not allowed in the Java runner.");
            if (unit.getTypeDecls().size() != 1) reject("Provide one class named Main.");
            if (!(unit.getTypeDecls().get(0) instanceof ClassTree)) reject("Provide one class named Main.");
            ClassTree mainClass = (ClassTree) unit.getTypeDecls().get(0);
            if (!mainClass.getSimpleName().contentEquals("Main") || mainClass.getKind() != Tree.Kind.CLASS
                    || mainClass.getExtendsClause() != null || !mainClass.getImplementsClause().isEmpty()) reject("Only a plain class named Main is supported.");
            if (mainClass.getMembers().size() != 1) reject("Main must contain only a main method.");
            if (!(mainClass.getMembers().get(0) instanceof MethodTree)) reject("Main must contain only a main method.");
            MethodTree main = (MethodTree) mainClass.getMembers().get(0);
            if (!main.getName().contentEquals("main") || !main.getModifiers().getFlags().containsAll(EnumSet.of(Modifier.PUBLIC, Modifier.STATIC))
                    || !main.getReturnType().toString().equals("void") || main.getParameters().size() != 1
                    || !Set.of("String[]", "java.lang.String[]").contains(main.getParameters().get(0).getType().toString())
                    || main.getBody() == null) reject("Use public static void main(String[] args) as the entry point.");
            var variables = new HashSet<String>();
            variables.add(main.getParameters().get(0).getName().toString());
            statement(main.getBody(), variables);
        }

        private void statement(StatementTree tree, Set<String> variables) {
            count(tree);
            if (tree instanceof BlockTree block) {
                for (StatementTree item : block.getStatements()) statement(item, variables);
            } else if (tree instanceof VariableTree variable) {
                if (!VARIABLE_TYPES.contains(variable.getType().toString())) reject("Only primitive and String local variables are supported.");
                if (variable.getInitializer() != null) expression(variable.getInitializer(), variables);
                variables.add(variable.getName().toString());
            } else if (tree instanceof ExpressionStatementTree expressionStatement) {
                ExpressionTree expr = expressionStatement.getExpression();
                if (expr instanceof AssignmentTree assignment) {
                    identifier(assignment.getVariable(), variables);
                    expression(assignment.getExpression(), variables);
                } else if (expr instanceof CompoundAssignmentTree assignment) {
                    identifier(assignment.getVariable(), variables);
                    expression(assignment.getExpression(), variables);
                } else if (expr instanceof UnaryTree unary && Set.of(Tree.Kind.PREFIX_INCREMENT, Tree.Kind.PREFIX_DECREMENT,
                        Tree.Kind.POSTFIX_INCREMENT, Tree.Kind.POSTFIX_DECREMENT).contains(unary.getKind())) {
                    identifier(unary.getExpression(), variables);
                } else if (expr instanceof MethodInvocationTree invocation && OUTPUT_METHODS.contains(invocation.getMethodSelect().toString())) {
                    invocation.getArguments().forEach(argument -> expression(argument, variables));
                } else {
                    reject("Only variable assignments and System.out print calls are allowed as statements.");
                }
            } else if (tree instanceof IfTree conditional) {
                expression(conditional.getCondition(), variables);
                statement(conditional.getThenStatement(), new HashSet<>(variables));
                if (conditional.getElseStatement() != null) statement(conditional.getElseStatement(), new HashSet<>(variables));
            } else if (tree instanceof ReturnTree returned && returned.getExpression() == null) {
                // A plain return from main is safe.
            } else if (tree instanceof EmptyStatementTree) {
                // Empty statements are harmless.
            } else {
                reject("Loops, object creation, methods, and other Java statements are not supported by the restricted runner.");
            }
        }

        private void expression(ExpressionTree tree, Set<String> variables) {
            count(tree);
            if (tree instanceof LiteralTree) return;
            if (tree instanceof IdentifierTree identifier) {
                if (!variables.contains(identifier.getName().toString()) && !identifier.getName().contentEquals("Math")) reject("Unknown or restricted identifier: " + identifier.getName());
            } else if (tree instanceof ParenthesizedTree parenthesized) {
                expression(parenthesized.getExpression(), variables);
            } else if (tree instanceof BinaryTree binary) {
                expression(binary.getLeftOperand(), variables);
                expression(binary.getRightOperand(), variables);
            } else if (tree instanceof UnaryTree unary && !Set.of(Tree.Kind.PREFIX_INCREMENT, Tree.Kind.PREFIX_DECREMENT,
                    Tree.Kind.POSTFIX_INCREMENT, Tree.Kind.POSTFIX_DECREMENT).contains(unary.getKind())) {
                expression(unary.getExpression(), variables);
            } else if (tree instanceof ConditionalExpressionTree conditional) {
                expression(conditional.getCondition(), variables);
                expression(conditional.getTrueExpression(), variables);
                expression(conditional.getFalseExpression(), variables);
            } else if (tree instanceof MethodInvocationTree invocation && MATH_METHODS.contains(invocation.getMethodSelect().toString())) {
                invocation.getArguments().forEach(argument -> expression(argument, variables));
            } else {
                reject("Only literals, local variables, arithmetic, conditionals, and basic Math calls are supported.");
            }
        }

        private void identifier(ExpressionTree tree, Set<String> variables) {
            if (!(tree instanceof IdentifierTree identifier) || !variables.contains(identifier.getName().toString())) reject("Assignments must target a declared local variable.");
        }

        private void count(Tree tree) {
            if (++nodes > MAX_AST_NODES) reject("Java source is too complex for the restricted runner.");
        }

        private static void reject(String message) { throw new RestrictedCodeException(message); }
    }
}
