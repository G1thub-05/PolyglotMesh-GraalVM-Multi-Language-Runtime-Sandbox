package com.polyglotmesh.mapper;

import com.polyglotmesh.dto.response.ExecutionHistoryResponse;
import com.polyglotmesh.dto.response.ExecutionResponse;
import com.polyglotmesh.entity.ExecutionHistory;
import org.springframework.stereotype.Component;

@Component
public class ExecutionHistoryMapper {
    public ExecutionHistoryResponse toHistoryResponse(ExecutionHistory entity) {
        return new ExecutionHistoryResponse(entity.getId(), entity.getScriptId(), entity.getLanguage(),
                entity.getExecutionStatus(), entity.getExecutionTimeMs(), entity.getStdout(), entity.getStderr(),
                entity.getErrorMessage(), entity.getCreatedAt());
    }

    public ExecutionResponse toExecutionResponse(ExecutionHistory entity) {
        return new ExecutionResponse(entity.getId(), entity.getLanguage(), entity.getExecutionStatus(), entity.getStdout(),
                entity.getStderr(), entity.getExecutionTimeMs(), entity.getErrorMessage(), entity.getCreatedAt());
    }
}
