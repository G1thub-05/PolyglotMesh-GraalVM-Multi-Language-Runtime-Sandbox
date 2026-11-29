package com.polyglotmesh.repository;

import com.polyglotmesh.entity.ExecutionHistory;
import org.springframework.data.mongodb.repository.ReactiveMongoRepository;

public interface ExecutionHistoryRepository extends ReactiveMongoRepository<ExecutionHistory, String> { }
