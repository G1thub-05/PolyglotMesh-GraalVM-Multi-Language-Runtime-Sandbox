package com.infotact.polyglotmesh.dto;

public record CodeResponse(
        String output,
        String error,
        long executionTimeMs
) {}