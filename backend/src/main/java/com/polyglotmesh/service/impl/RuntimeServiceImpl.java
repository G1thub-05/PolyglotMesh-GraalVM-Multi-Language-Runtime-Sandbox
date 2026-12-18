package com.polyglotmesh.service.impl;

import com.polyglotmesh.config.ExecutionProperties;
import com.polyglotmesh.dto.response.RuntimeInfoResponse;
import com.polyglotmesh.execution.engine.PolyglotExecutionEngine;
import com.polyglotmesh.service.RuntimeService;
import java.util.List;
import org.graalvm.polyglot.Engine;
import org.springframework.stereotype.Service;
import javax.tools.ToolProvider;

@Service
public class RuntimeServiceImpl implements RuntimeService {
    private final ExecutionProperties properties; private final PolyglotExecutionEngine executionEngine;
    public RuntimeServiceImpl(ExecutionProperties properties,PolyglotExecutionEngine executionEngine){this.properties=properties;this.executionEngine=executionEngine;}
    @Override public RuntimeInfoResponse getRuntimeInfo(){
        try(var engine=Engine.create()){
            var installed=engine.getLanguages();
            var languages=List.of(
                    new RuntimeInfoResponse.LanguageStatus("python","Python",installed.containsKey("python"),installed.containsKey("python")?"Ready":"Unavailable"),
                    new RuntimeInfoResponse.LanguageStatus("javascript","JavaScript",installed.containsKey("js"),installed.containsKey("js")?"Ready":"Unavailable"),
                    new RuntimeInfoResponse.LanguageStatus("ruby","Ruby",installed.containsKey("ruby"),installed.containsKey("ruby")?"Ready":"Unavailable"),
                    new RuntimeInfoResponse.LanguageStatus("java","Java",ToolProvider.getSystemJavaCompiler() != null,
                            ToolProvider.getSystemJavaCompiler() != null ? "Restricted console runner" : "JDK compiler unavailable"));
            return new RuntimeInfoResponse(executionEngine.graalVersion(),System.getProperty("java.version"),
                    engine.getImplementationName(),
                    "Context restrictions (same-process; external isolation required)",properties.timeoutMs(),properties.maxCodeSize(),properties.maxOutputSize(),properties.maxConcurrentExecutions(),languages);
        }
    }
}
