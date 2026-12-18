package com.polyglotmesh.exception;

import com.polyglotmesh.dto.response.ApiErrorResponse;
import jakarta.validation.ConstraintViolationException;
import java.time.Instant;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ServerWebExchange;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(ResourceNotFoundException.class)
    ResponseEntity<ApiErrorResponse> notFound(ResourceNotFoundException ex, ServerWebExchange exchange) {
        return response(HttpStatus.NOT_FOUND, ex.getMessage(), exchange, Map.of());
    }
    @ExceptionHandler({InvalidLanguageException.class, IllegalArgumentException.class})
    ResponseEntity<ApiErrorResponse> badRequest(RuntimeException ex, ServerWebExchange exchange) {
        return response(HttpStatus.BAD_REQUEST, ex.getMessage(), exchange, Map.of());
    }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiErrorResponse> validation(MethodArgumentNotValidException ex, ServerWebExchange exchange) {
        var errors = ex.getBindingResult().getFieldErrors().stream().collect(Collectors.toMap(
                e -> e.getField(), e -> e.getDefaultMessage() == null ? "Invalid value" : e.getDefaultMessage(), (a,b) -> a));
        return response(HttpStatus.BAD_REQUEST, "Request validation failed", exchange, errors);
    }
    @ExceptionHandler(ConstraintViolationException.class)
    ResponseEntity<ApiErrorResponse> constraint(ConstraintViolationException ex, ServerWebExchange exchange) {
        return response(HttpStatus.BAD_REQUEST, ex.getMessage(), exchange, Map.of());
    }
    @ExceptionHandler(CodeExecutionException.class)
    ResponseEntity<ApiErrorResponse> execution(CodeExecutionException ex, ServerWebExchange exchange) {
        return response(HttpStatus.UNPROCESSABLE_ENTITY, ex.getMessage(), exchange, Map.of());
    }
    @ExceptionHandler(Exception.class)
    ResponseEntity<ApiErrorResponse> unexpected(Exception ex, ServerWebExchange exchange) {
        return response(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected server error", exchange, Map.of());
    }
    private ResponseEntity<ApiErrorResponse> response(HttpStatus status, String message, ServerWebExchange exchange, Map<String,String> fields) {
        return ResponseEntity.status(status).body(new ApiErrorResponse(Instant.now(), status.value(), status.getReasonPhrase(),
                message, exchange.getRequest().getPath().value(), fields));
    }
}
