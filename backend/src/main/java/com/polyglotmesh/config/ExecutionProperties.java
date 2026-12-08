package com.polyglotmesh.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.execution")
public record ExecutionProperties(
    long timeoutMs,
    int maxCodeSize,
    int maxOutputSize,
    int maxConcurrentExecutions,
    int maxQueueSize,
    long maxStatements) { }
