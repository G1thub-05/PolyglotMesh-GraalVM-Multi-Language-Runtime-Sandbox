package com.polyglotmesh.service.impl;

import com.polyglotmesh.dto.response.ExecutionHistoryResponse;
import com.polyglotmesh.dto.response.PageResponse;
import com.polyglotmesh.exception.ResourceNotFoundException;
import com.polyglotmesh.mapper.ExecutionHistoryMapper;
import com.polyglotmesh.repository.ExecutionHistoryRepository;
import com.polyglotmesh.service.ExecutionHistoryService;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

@Service
public class ExecutionHistoryServiceImpl implements ExecutionHistoryService {
    private final ExecutionHistoryRepository repository;
    private final ExecutionHistoryMapper mapper;
    public ExecutionHistoryServiceImpl(ExecutionHistoryRepository repository,ExecutionHistoryMapper mapper){this.repository=repository;this.mapper=mapper;}
    @Override public Mono<PageResponse<ExecutionHistoryResponse>> list(long page,long size){
        long p=Math.max(0,page),s=Math.max(1,Math.min(100,size));
        return Mono.zip(repository.findAll().skip(p*s).take(s).map(mapper::toHistoryResponse).collectList(),repository.count())
                .map(t->new PageResponse<>(t.getT1(),p,s,t.getT2(),(long)Math.ceil((double)t.getT2()/s)));
    }
    @Override public Mono<ExecutionHistoryResponse> get(String id){return repository.findById(id).switchIfEmpty(Mono.error(new ResourceNotFoundException("Execution not found: "+id))).map(mapper::toHistoryResponse);}
    @Override public Mono<Void> delete(String id){return repository.findById(id)
            .switchIfEmpty(Mono.error(new ResourceNotFoundException("Execution not found: "+id)))
            .flatMap(repository::delete);}
    @Override public Mono<Void> clear(){return repository.deleteAll();}
}
