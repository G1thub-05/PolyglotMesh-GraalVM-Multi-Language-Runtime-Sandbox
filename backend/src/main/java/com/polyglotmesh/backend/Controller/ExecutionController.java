
package com.polyglotmesh.backend.controller;

import com.polyglotmesh.backend.dto.ExecutionRequest;
import com.polyglotmesh.backend.dto.ExecutionResponse;
import com.polyglotmesh.backend.service.ExecutionService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/execution")
@CrossOrigin(origins = "http://localhost:5173")
public class ExecutionController {

    private final ExecutionService executionService;

    public ExecutionController(
            ExecutionService executionService) {
        this.executionService = executionService;
    }

    @GetMapping("/test")
    public String testExecution() {
        return "PolyglotMesh Execution Service is Running!";
    }

    @PostMapping("/run")
    public ExecutionResponse runCode(
            @RequestBody ExecutionRequest request) {

        return executionService.execute(request);
    }
}
