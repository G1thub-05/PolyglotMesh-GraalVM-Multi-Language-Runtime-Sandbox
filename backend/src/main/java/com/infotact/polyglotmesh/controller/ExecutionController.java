package com.infotact.polyglotmesh.controller;

import com.infotact.polyglotmesh.dto.CodeRequest;
import com.infotact.polyglotmesh.dto.CodeResponse;
import com.infotact.polyglotmesh.dto.InteropRequest;
import com.infotact.polyglotmesh.service.PolyglotExecutionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ExecutionController {

    private final PolyglotExecutionService executionService;

    @Autowired
    public ExecutionController(PolyglotExecutionService executionService) {
        this.executionService = executionService;
    }

    @PostMapping("/execute")
    public Mono<CodeResponse> executeCode(@RequestBody CodeRequest request) {
        return Mono.just(executionService.executeCode(request));
    }

    @GetMapping("/audit")
    public Mono<CodeResponse> runPolyglotAudit() {
        return Mono.just(executionService.runPolyglotMemoryAudit());
    }

    @PostMapping("/interop")
    public Mono<CodeResponse> runCustomInterop(@RequestBody InteropRequest request) {
        return Mono.just(executionService.executeCustomInterop(request));
    }
}