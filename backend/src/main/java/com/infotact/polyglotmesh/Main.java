package com.infotact.polyglotmesh;

import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.Value;

public class Main {
    public static void main(String[] args) {
        System.out.println("Initializing PolyglotMesh Backend...");
        try (Context context = Context.create()) {
            Value result = context.eval("python", "'Hello from Python inside GraalVM engine!'");
            System.out.println("Execution Result: " + result.asString());
        }
    }
}