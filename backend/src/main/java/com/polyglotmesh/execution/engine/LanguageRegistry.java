package com.polyglotmesh.execution.engine;

import com.polyglotmesh.exception.InvalidLanguageException;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class LanguageRegistry {
    private final Map<String,String> languages = Map.of("python", "python", "javascript", "js", "js", "js", "ruby", "ruby");
    public String resolve(String language) {
        var resolved = languages.get(language == null ? "" : language.trim().toLowerCase());
        if (resolved == null) throw new InvalidLanguageException("Unsupported execution language. Choose Java, Python, JavaScript, or Ruby.");
        return resolved;
    }
    public boolean supports(String language) { return languages.containsKey(language); }
}
