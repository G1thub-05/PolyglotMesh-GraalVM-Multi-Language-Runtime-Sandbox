package com.polyglotmesh.service;

import com.polyglotmesh.dto.request.ExecuteCodeRequest;
import com.polyglotmesh.dto.response.ExecutionResponse;
import com.polyglotmesh.dto.response.BenchmarkResponse;
import reactor.core.publisher.Mono;

public interface ExecutionService {
    Mono<ExecutionResponse> execute(ExecuteCodeRequest request);
    Mono<BenchmarkResponse> benchmark(ExecuteCodeRequest request);
}
