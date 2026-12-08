package com.polyglotmesh.service;

import com.polyglotmesh.dto.request.CreateScriptRequest;
import com.polyglotmesh.dto.request.UpdateScriptRequest;
import com.polyglotmesh.dto.response.PageResponse;
import com.polyglotmesh.dto.response.ScriptResponse;
import reactor.core.publisher.Mono;

public interface ScriptService {
    Mono<ScriptResponse> create(CreateScriptRequest request);
    Mono<PageResponse<ScriptResponse>> list(long page, long size);
    Mono<ScriptResponse> get(String id);
    Mono<ScriptResponse> update(String id, UpdateScriptRequest request);
    Mono<Void> delete(String id);
}
