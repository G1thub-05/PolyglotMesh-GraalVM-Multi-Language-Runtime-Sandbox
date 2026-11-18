package com.infotact.polyglotmesh.dto;

import jakarta.validation.constraints.NotBlank;

public record CodeRequest(
        @NotBlank(message = "Language is required") String language,
        @NotBlank(message = "Code cannot be empty") String code
) {}