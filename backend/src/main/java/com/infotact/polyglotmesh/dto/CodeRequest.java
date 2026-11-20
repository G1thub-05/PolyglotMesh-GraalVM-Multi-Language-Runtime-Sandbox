package com.infotact.polyglotmesh.dto;

public record CodeRequest(
        String language,
        String code
) {}