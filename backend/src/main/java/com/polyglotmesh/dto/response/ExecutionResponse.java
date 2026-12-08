package com.polyglotmesh.dto.response;

import com.polyglotmesh.constants.ExecutionStatus;
import java.time.Instant;

public record ExecutionResponse(String executionId, String language, ExecutionStatus status,
                                String stdout, String stderr, double executionTimeMs,
                                String errorMessage, Instant createdAt,
                                Double cpuUsagePercent, Double memoryUsageMb,
                                Double baselineServiceCallMs) {
    public ExecutionResponse(String executionId, String language, ExecutionStatus status,
            String stdout, String stderr, double executionTimeMs, String errorMessage, Instant createdAt) {
        this(executionId, language, status, stdout, stderr, executionTimeMs, errorMessage, createdAt, null, null, null);
    }

    public ExecutionResponse withResourceMetrics(Double cpu, Double memoryMb) {
        return new ExecutionResponse(executionId, language, status, stdout, stderr, executionTimeMs,
                errorMessage, createdAt, cpu, memoryMb, baselineServiceCallMs);
    }

    public ExecutionResponse withBaselineServiceCallMs(Double durationMs) {
        return new ExecutionResponse(executionId, language, status, stdout, stderr, executionTimeMs,
                errorMessage, createdAt, cpuUsagePercent, memoryUsageMb, durationMs);
    }
}
