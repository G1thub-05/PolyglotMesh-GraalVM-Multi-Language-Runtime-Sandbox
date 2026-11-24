package com.polyglotmesh.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ExecuteCodeRequest(
        @NotBlank @Size(max = 32) String language,
        @NotBlank @Size(max = 50000) String code,
        String scriptId) {
}
