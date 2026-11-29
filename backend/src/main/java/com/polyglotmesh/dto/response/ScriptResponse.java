package com.polyglotmesh.dto.response;

import java.time.Instant;

public record ScriptResponse(String id, String name, String description, String language,
                             String sourceCode, Instant createdAt, Instant updatedAt) { }
