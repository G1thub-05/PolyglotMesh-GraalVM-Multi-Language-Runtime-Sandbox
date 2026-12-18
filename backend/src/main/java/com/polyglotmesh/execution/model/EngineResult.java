package com.polyglotmesh.execution.model;

import com.polyglotmesh.constants.ExecutionStatus;

public record EngineResult(ExecutionStatus status, String stdout, String stderr, String errorMessage, double durationMs,
                           Double cpuUsagePercent, Double memoryUsageMb) {
    public EngineResult(ExecutionStatus status, String stdout, String stderr, String errorMessage, double durationMs) {
        this(status, stdout, stderr, errorMessage, durationMs, null, null);
    }

    public EngineResult withResourceMetrics(ExecutionResourceMetrics.Reading metrics) {
        return new EngineResult(status, stdout, stderr, errorMessage, durationMs,
                metrics.cpuUsagePercent(), metrics.memoryUsageMb());
    }
}
