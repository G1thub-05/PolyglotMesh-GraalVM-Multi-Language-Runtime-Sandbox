package com.infotact.polyglotmesh.config;

import com.infotact.polyglotmesh.dto.CodeRequest;
import com.infotact.polyglotmesh.dto.CodeResponse;
import org.springframework.aot.hint.MemberCategory;
import org.springframework.aot.hint.RuntimeHints;
import org.springframework.aot.hint.RuntimeHintsRegistrar;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.ImportRuntimeHints;

@Configuration
@ImportRuntimeHints(NativeRuntimeHintsConfig.PolyglotRuntimeHints.class)
public class NativeRuntimeHintsConfig {

    static class PolyglotRuntimeHints implements RuntimeHintsRegistrar {

        @Override
        public void registerHints(RuntimeHints hints, ClassLoader classLoader) {
            // Register DTO records for Jackson serialization/deserialization in Native Image
            hints.reflection().registerType(CodeRequest.class,
                    MemberCategory.INVOKE_DECLARED_CONSTRUCTORS,
                    MemberCategory.INVOKE_DECLARED_METHODS,
                    MemberCategory.DECLARED_FIELDS);

            hints.reflection().registerType(CodeResponse.class,
                    MemberCategory.INVOKE_DECLARED_CONSTRUCTORS,
                    MemberCategory.INVOKE_DECLARED_METHODS,
                    MemberCategory.DECLARED_FIELDS);

            hints.reflection().registerType(com.infotact.polyglotmesh.dto.InteropRequest.class,
                    MemberCategory.INVOKE_DECLARED_CONSTRUCTORS,
                    MemberCategory.INVOKE_DECLARED_METHODS,
                    MemberCategory.DECLARED_FIELDS);
            // Register GraalVM Polyglot language metadata resources
            hints.resources().registerPattern("META-INF/truffle/*");
            hints.resources().registerPattern("org/graalvm/polyglot/*");
        }
    }
}