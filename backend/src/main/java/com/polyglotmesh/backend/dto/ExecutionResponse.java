
package com.polyglotmesh.backend.dto;

public class ExecutionResponse {

    private String output;
    private String error;
    private long executionTime;
    private boolean success;

    public ExecutionResponse() {
    }

    public ExecutionResponse(
            String output,
            String error,
            long executionTime,
            boolean success) {

        this.output = output;
        this.error = error;
        this.executionTime = executionTime;
        this.success = success;
    }

    public String getOutput() {
        return output;
    }

    public void setOutput(String output) {
        this.output = output;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }

    public long getExecutionTime() {
        return executionTime;
    }

    public void setExecutionTime(long executionTime) {
        this.executionTime = executionTime;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }
}
