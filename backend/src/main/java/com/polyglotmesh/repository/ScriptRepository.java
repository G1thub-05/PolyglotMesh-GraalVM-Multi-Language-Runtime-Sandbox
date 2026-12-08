package com.polyglotmesh.repository;

import com.polyglotmesh.entity.Script;
import org.springframework.data.mongodb.repository.ReactiveMongoRepository;

public interface ScriptRepository extends ReactiveMongoRepository<Script, String> { }
