package com.polyglotmesh.controller;

import com.polyglotmesh.dto.response.ExecutionHistoryResponse;
import com.polyglotmesh.dto.response.PageResponse;
import com.polyglotmesh.service.ExecutionHistoryService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/v1/executions")
public class ExecutionHistoryController {
    private final ExecutionHistoryService service;
    public ExecutionHistoryController(ExecutionHistoryService service){this.service=service;}
    @GetMapping public Mono<PageResponse<ExecutionHistoryResponse>> list(@RequestParam(defaultValue="0") long page,@RequestParam(defaultValue="20") long size){return service.list(page,size);}
    @GetMapping("/{id}") public Mono<ExecutionHistoryResponse> get(@PathVariable String id){return service.get(id);}
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public Mono<Void> delete(@PathVariable String id){return service.delete(id);}
    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public Mono<Void> clear(){return service.clear();}
}
