package com.infotact.polyglotmesh.dto;

import java.util.Map;

public record InteropRequest(
        Map<String, Object> sharedState,
        String script
) {}
