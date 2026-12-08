package com.polyglotmesh.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Bean;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.beans.factory.annotation.Value;

@Configuration
@EnableConfigurationProperties(ExecutionProperties.class)
public class ExecutionConfig {
    @Bean
    CorsWebFilter corsWebFilter(
        @Value("${app.cors.allowed-origins}") String configuredOrigins) {
        var cors = new CorsConfiguration();
        cors.setAllowedOrigins(java.util.Arrays.stream(configuredOrigins.split(",")).map(String::trim).toList());
        cors.addAllowedHeader("*");
        cors.setAllowedMethods(java.util.List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", cors);
        return new CorsWebFilter(source);
    }

    @Bean(name = "guestExecutionExecutor")
    ThreadPoolTaskExecutor guestExecutionExecutor(ExecutionProperties properties) {
        var executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(properties.maxConcurrentExecutions());
        executor.setMaxPoolSize(properties.maxConcurrentExecutions());
        executor.setQueueCapacity(properties.maxQueueSize());
        executor.setThreadNamePrefix("guest-exec-");
        executor.setWaitForTasksToCompleteOnShutdown(false);
        executor.initialize();
        return executor;
    }
}
