package com.polyglotmesh.service.impl;

import com.polyglotmesh.dto.request.CreateScriptRequest;
import com.polyglotmesh.dto.request.UpdateScriptRequest;
import com.polyglotmesh.dto.response.PageResponse;
import com.polyglotmesh.dto.response.ScriptResponse;
import com.polyglotmesh.exception.ResourceNotFoundException;
import com.polyglotmesh.mapper.ScriptMapper;
import com.polyglotmesh.repository.ScriptRepository;
import com.polyglotmesh.service.ScriptService;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

@Service
public class ScriptServiceImpl implements ScriptService {
    private final ScriptRepository repository; private final ScriptMapper mapper;
    public ScriptServiceImpl(ScriptRepository repository, ScriptMapper mapper){this.repository=repository;this.mapper=mapper;}
    @Override public Mono<ScriptResponse> create(CreateScriptRequest request){return repository.save(mapper.from(request)).map(mapper::toResponse);}
    @Override public Mono<PageResponse<ScriptResponse>> list(long page,long size){
        long safePage=Math.max(0,page), safeSize=Math.max(1,Math.min(100,size));
        return Mono.zip(repository.findAll().skip(safePage*safeSize).take(safeSize).map(mapper::toResponse).collectList(),repository.count())
                .map(tuple->new PageResponse<>(tuple.getT1(),safePage,safeSize,tuple.getT2(),(long)Math.ceil((double)tuple.getT2()/safeSize)));
    }
    @Override public Mono<ScriptResponse> get(String id){return repository.findById(id).switchIfEmpty(Mono.error(new ResourceNotFoundException("Script not found: "+id))).map(mapper::toResponse);}
    @Override public Mono<ScriptResponse> update(String id,UpdateScriptRequest request){return repository.findById(id)
            .switchIfEmpty(Mono.error(new ResourceNotFoundException("Script not found: "+id))).flatMap(script->{mapper.update(script,request);return repository.save(script);}).map(mapper::toResponse);}
    @Override public Mono<Void> delete(String id){return repository.existsById(id).flatMap(exists->exists?repository.deleteById(id):Mono.error(new ResourceNotFoundException("Script not found: "+id)));}
}
