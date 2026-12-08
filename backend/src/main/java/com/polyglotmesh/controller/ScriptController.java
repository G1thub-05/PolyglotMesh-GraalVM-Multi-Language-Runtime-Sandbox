package com.polyglotmesh.controller;

import com.polyglotmesh.dto.request.CreateScriptRequest;
import com.polyglotmesh.dto.request.UpdateScriptRequest;
import com.polyglotmesh.dto.response.PageResponse;
import com.polyglotmesh.dto.response.ScriptResponse;
import com.polyglotmesh.service.ScriptService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/v1/scripts")
public class ScriptController {
    private final ScriptService service;
    public ScriptController(ScriptService service){this.service=service;}
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Mono<ScriptResponse> create(@Valid @RequestBody CreateScriptRequest request){return service.create(request);}
    @GetMapping public Mono<PageResponse<ScriptResponse>> list(@RequestParam(defaultValue="0") long page,@RequestParam(defaultValue="20") long size){return service.list(page,size);}
    @GetMapping("/{id}") public Mono<ScriptResponse> get(@PathVariable String id){return service.get(id);}
    @PutMapping("/{id}") public Mono<ScriptResponse> update(@PathVariable String id,@Valid @RequestBody UpdateScriptRequest request){return service.update(id,request);}
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public Mono<Void> delete(@PathVariable String id){return service.delete(id);}
}
