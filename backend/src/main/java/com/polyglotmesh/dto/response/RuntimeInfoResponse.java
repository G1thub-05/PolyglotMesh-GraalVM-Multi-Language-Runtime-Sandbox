package com.polyglotmesh.dto.response;

import java.util.List;

public record RuntimeInfoResponse(String graalVmVersion, String javaVersion, String truffleStatus,
                                  String sandboxMode, long timeoutMs, int maxCodeSize,
                                  int maxOutputSize, int maxConcurrentExecutions,
                                  List<LanguageStatus> languages) {
    public record LanguageStatus(String id, String displayName, boolean executable, String status) { }
}
