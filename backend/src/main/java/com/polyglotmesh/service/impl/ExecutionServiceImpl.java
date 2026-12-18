package com.polyglotmesh.service.impl;

import com.polyglotmesh.config.ExecutionProperties;
import com.polyglotmesh.dto.request.ExecuteCodeRequest;
import com.polyglotmesh.dto.response.ExecutionResponse;
import com.polyglotmesh.dto.response.BenchmarkResponse;
import com.polyglotmesh.entity.ExecutionHistory;
import com.polyglotmesh.execution.engine.LanguageRegistry;
import com.polyglotmesh.execution.engine.JavaExecutionEngine;
import com.polyglotmesh.execution.engine.PolyglotExecutionEngine;
import com.polyglotmesh.mapper.ExecutionHistoryMapper;
import com.polyglotmesh.repository.ExecutionHistoryRepository;
import com.polyglotmesh.service.ExecutionService;
import java.time.Instant;
import java.util.concurrent.CompletableFuture;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
public class ExecutionServiceImpl implements ExecutionService {
    private final PolyglotExecutionEngine engine;
    private final JavaExecutionEngine javaEngine;
    private final ExecutionHistoryRepository repository;
    private final ExecutionProperties properties;
    private final LanguageRegistry languages;
    private final ExecutionHistoryMapper mapper;
    private final WebClient baselineClient;
    private final String baselineServiceUrl;
    public ExecutionServiceImpl(PolyglotExecutionEngine engine, JavaExecutionEngine javaEngine, ExecutionHistoryRepository repository,
                                ExecutionProperties properties, LanguageRegistry languages, ExecutionHistoryMapper mapper,
                                @Value("${app.execution.baseline-service-url:}") String baselineServiceUrl) {
        this.engine=engine; this.javaEngine=javaEngine; this.repository=repository; this.properties=properties; this.languages=languages; this.mapper=mapper;
        this.baselineClient=WebClient.builder().build(); this.baselineServiceUrl=baselineServiceUrl;
    }
    @Override public Mono<ExecutionResponse> execute(ExecuteCodeRequest request) {
        String language = request.language().trim().toLowerCase();
        var execution = run(language, request.code());
        return Mono.fromFuture(execution)
                .flatMap(result -> {
                    var history = new ExecutionHistory(); history.setScriptId(request.scriptId());
                    history.setLanguage(language); history.setExecutionStatus(result.status());
                    history.setExecutionTimeMs(result.durationMs()); history.setStdout(trim(result.stdout()));
                    history.setStderr(trim(result.stderr())); history.setErrorMessage(result.errorMessage()); history.setCreatedAt(Instant.now());
                    return repository.save(history).map(saved -> mapper.toExecutionResponse(saved)
                            .withResourceMetrics(result.cpuUsagePercent(), result.memoryUsageMb()))
                            .flatMap(response -> measureBaseline(response, language, request.code()));
                });
    }

    @Override public Mono<BenchmarkResponse> benchmark(ExecuteCodeRequest request) {
        String language = request.language().trim().toLowerCase();
        return Mono.fromFuture(run(language, request.code()))
                .map(result -> new BenchmarkResponse(result.status(), result.durationMs()));
    }

    private CompletableFuture<com.polyglotmesh.execution.model.EngineResult> run(String language, String code) {
        if (!language.equals("java")) languages.resolve(language);
        if (code == null || code.isBlank()) throw new IllegalArgumentException("Code must not be empty.");
        if (code.length() > properties.maxCodeSize()) throw new IllegalArgumentException("Code exceeds the configured size limit.");
        return language.equals("java") ? javaEngine.execute(code) : engine.execute(language, code);
    }

    private Mono<ExecutionResponse> measureBaseline(ExecutionResponse response, String language, String code) {
        if (baselineServiceUrl == null || baselineServiceUrl.isBlank()) return Mono.just(response);
        var request = new ExecuteCodeRequest(language, code, null);
        return baselineClient.post().uri(baselineServiceUrl).bodyValue(request).retrieve()
                .bodyToMono(BenchmarkResponse.class).elapsed()
                .timeout(Duration.ofMillis(Math.max(1000, properties.timeoutMs() + 2000)))
                .map(measured -> measured.getT2().status() == response.status()
                        ? response.withBaselineServiceCallMs(measured.getT1().doubleValue())
                        : response)
                .onErrorResume(error -> Mono.just(response));
    }
    private String trim(String value) {
        if (value == null) return "";
        int cap = properties.maxOutputSize(); return value.length() <= cap ? value : value.substring(0, cap);
    }
}
