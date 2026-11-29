package com.polyglotmesh.controller;

import com.polyglotmesh.dto.request.ExecuteCodeRequest;
import com.polyglotmesh.dto.response.ExecutionResponse;
import com.polyglotmesh.dto.response.BenchmarkResponse;
import com.polyglotmesh.service.ExecutionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/v1/executions")
public class ExecutionController {
    private final ExecutionService service;
    public ExecutionController(ExecutionService service){this.service=service;}
    @PostMapping
    @ResponseStatus(HttpStatus.OK)
    public Mono<ExecutionResponse> execute(@Valid @RequestBody ExecuteCodeRequest request){return service.execute(request);}
    @PostMapping("/benchmark")
    public Mono<BenchmarkResponse> benchmark(@Valid @RequestBody ExecuteCodeRequest request){return service.benchmark(request);}
}
