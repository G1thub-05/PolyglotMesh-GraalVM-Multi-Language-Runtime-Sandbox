package com.polyglotmesh.entity;

import com.polyglotmesh.constants.ExecutionStatus;
import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("execution_history")
public class ExecutionHistory {
    @Id private String id;
    @Indexed private String scriptId;
    @Indexed private String language;
    @Indexed private ExecutionStatus executionStatus;
    private double executionTimeMs;
    private String stdout;
    private String stderr;
    private String errorMessage;
    @Indexed private Instant createdAt;

    public String getId() {
        return id;
    }

    public void setId(String v) {
        id = v;
    }

    public String getScriptId() {
        return scriptId;
    }

    public void setScriptId(String v) {
        scriptId = v;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String v) {
        language = v;
    }

    public ExecutionStatus getExecutionStatus() {
        return executionStatus;
    }

    public void setExecutionStatus(ExecutionStatus v) {
        executionStatus = v;
    }

    public double getExecutionTimeMs() {
        return executionTimeMs;
    }

    public void setExecutionTimeMs(double v) {
        executionTimeMs = v;
    }

    public String getStdout() {
        return stdout;
    }

    public void setStdout(String v) {
        stdout = v;
    }

    public String getStderr() {
        return stderr;
    }

    public void setStderr(String v) {
        stderr = v;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String v) {
        errorMessage = v;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant v) {
        createdAt = v;
    }
}
