package com.polyglotmesh.validation;

import static org.junit.jupiter.api.Assertions.*;

import com.polyglotmesh.dto.request.ExecuteCodeRequest;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;

class ExecuteCodeRequestValidationTest {
    @Test void rejectsBlankLanguageAndCode() {
        try(var factory=Validation.buildDefaultValidatorFactory()) {
            var violations=factory.getValidator().validate(new ExecuteCodeRequest(" "," ",null));
            assertEquals(2,violations.size());
        }
    }
}
