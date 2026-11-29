package com.polyglotmesh.controller;

import com.polyglotmesh.dto.response.RuntimeInfoResponse;
import com.polyglotmesh.service.RuntimeService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/runtime")
public class RuntimeController {
    private final RuntimeService service;
    public RuntimeController(RuntimeService service){this.service=service;}
    @GetMapping public RuntimeInfoResponse getRuntime(){return service.getRuntimeInfo();}
}
