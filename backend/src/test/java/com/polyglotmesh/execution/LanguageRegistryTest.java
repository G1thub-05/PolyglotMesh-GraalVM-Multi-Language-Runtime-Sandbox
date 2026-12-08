package com.polyglotmesh.execution;

import static org.junit.jupiter.api.Assertions.*;
import com.polyglotmesh.execution.engine.LanguageRegistry;
import com.polyglotmesh.exception.InvalidLanguageException;
import org.junit.jupiter.api.Test;

class LanguageRegistryTest {
    private final LanguageRegistry registry = new LanguageRegistry();
    @Test void resolvesPythonAndJavaScript(){assertEquals("python",registry.resolve("Python"));assertEquals("js",registry.resolve("javascript"));}
    @Test void rejectsJavaExecution(){assertThrows(InvalidLanguageException.class,()->registry.resolve("java"));}
}
