package com.polyglotmesh.mapper;

import com.polyglotmesh.dto.request.CreateScriptRequest;
import com.polyglotmesh.dto.request.UpdateScriptRequest;
import com.polyglotmesh.dto.response.ScriptResponse;
import com.polyglotmesh.entity.Script;
import java.time.Instant;
import org.springframework.stereotype.Component;

@Component
public class ScriptMapper {
    public Script from(CreateScriptRequest request) {
        var script = new Script(); script.setName(request.name()); script.setDescription(request.description());
        script.setLanguage(request.language()); script.setSourceCode(request.sourceCode());
        script.setCreatedAt(Instant.now()); script.setUpdatedAt(script.getCreatedAt()); return script;
    }
    public void update(Script script, UpdateScriptRequest request) {
        script.setName(request.name()); script.setDescription(request.description());
        script.setLanguage(request.language()); script.setSourceCode(request.sourceCode()); script.setUpdatedAt(Instant.now());
    }
    public ScriptResponse toResponse(Script script) {
        return new ScriptResponse(script.getId(), script.getName(), script.getDescription(), script.getLanguage(),
                script.getSourceCode(), script.getCreatedAt(), script.getUpdatedAt());
    }
}
