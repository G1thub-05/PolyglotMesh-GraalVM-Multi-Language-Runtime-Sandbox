package com.infotact.polyglotmesh.model;

public class CodeExecutionResponse {
    private String output;
    private String error;
    private long executionTimeMs;

    public CodeExecutionResponse(String output, String error, long executionTimeMs) {
        this.output = output;
        this.error = error;
        this.executionTimeMs = executionTimeMs;
    }

    public String getOutput() {
        return output;
    }

    public String getError() {
        return error;
    }

    public long getExecutionTimeMs() {
        return executionTimeMs;
    }
}
