package com.polyglotmesh.dto.response;

import com.polyglotmesh.constants.ExecutionStatus;
import java.time.Instant;

public record ExecutionHistoryResponse(String id, String scriptId, String language,
                                       ExecutionStatus executionStatus, double executionTimeMs,
                                       String stdout, String stderr, String errorMessage, Instant createdAt) { }
