package com.polyglotmesh.dto.response;

import com.polyglotmesh.constants.ExecutionStatus;

public record BenchmarkResponse(ExecutionStatus status, double executionTimeMs) { }
