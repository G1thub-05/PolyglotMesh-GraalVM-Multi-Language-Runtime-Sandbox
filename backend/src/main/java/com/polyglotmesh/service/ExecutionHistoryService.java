package com.polyglotmesh.service;

import com.polyglotmesh.dto.response.ExecutionHistoryResponse;
import com.polyglotmesh.dto.response.PageResponse;
import reactor.core.publisher.Mono;

public interface ExecutionHistoryService {
    Mono<PageResponse<ExecutionHistoryResponse>> list(long page,long size);
    Mono<ExecutionHistoryResponse> get(String id);
    Mono<Void> delete(String id);
    Mono<Void> clear();
}
