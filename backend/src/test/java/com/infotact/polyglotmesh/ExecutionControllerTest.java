package com.infotact.polyglotmesh;

import com.infotact.polyglotmesh.dto.CodeRequest;
import com.infotact.polyglotmesh.dto.CodeResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.reactive.server.WebTestClient;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ExecutionControllerTest {

    @Autowired
    private WebTestClient webTestClient;

    @Test
    void testPythonExecutionSuccess() {
        CodeRequest request = new CodeRequest("python", "print(15 * 4)");

        webTestClient.post()
                .uri("/api/execute")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .exchange()
                .expectStatus().isOk()
                .expectBody(CodeResponse.class)
                .value(res -> {
                    assertEquals("60", res.output());
                    assertTrue(res.error().isEmpty());
                });
    }

    @Test
    void testJavaScriptExecutionSuccess() {
        CodeRequest request = new CodeRequest("js", "console.log('PolyglotJS OK')");

        webTestClient.post()
                .uri("/api/execute")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .exchange()
                .expectStatus().isOk()
                .expectBody(CodeResponse.class)
                .value(res -> {
                    assertEquals("PolyglotJS OK", res.output());
                    assertTrue(res.error().isEmpty());
                });
    }

    @Test
    void testSandboxBlocksFileSystemAccess() {
        CodeRequest maliciousRequest = new CodeRequest("python", "open('C:/Windows/win.ini', 'r').read()");

        webTestClient.post()
                .uri("/api/execute")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(maliciousRequest)
                .exchange()
                .expectStatus().isOk()
                .expectBody(CodeResponse.class)
                .value(res -> {
                    assertFalse(res.error().isEmpty(), "Expected sandbox security exception");
                    assertTrue(res.error().contains("Sandbox Exception"));
                });
    }

    @Test
    void testPolyglotZeroSerializationMemoryAudit() {
        webTestClient.get()
                .uri("/api/audit")
                .exchange()
                .expectStatus().isOk()
                .expectBody(CodeResponse.class)
                .value(res -> {
                    assertTrue(res.output().contains("Polyglot Zero-Serialization Audit Passed!"));
                    assertTrue(res.output().contains("1250.00"));
                    assertTrue(res.error().isEmpty());
                });
    }
}
