package com.markethub.common.exception;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;

class GlobalExceptionHandlerTest {
    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void unexpectedExceptionNeverLeaksInternalMessage() {
        var problem = handler.unexpected(new RuntimeException("SQL password=secret syntax error"));
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR.value(), problem.getStatus());
        assertEquals("Unexpected internal server error", problem.getDetail());
        assertNotNull(problem.getProperties().get("timestamp"));
    }

    @Test
    void dataIntegrityConflictReturns409WithoutSqlDetails() {
        var problem = handler.data(new DataIntegrityViolationException("Duplicate entry 'x@y.com'"));
        assertEquals(HttpStatus.CONFLICT.value(), problem.getStatus());
        assertEquals("Conflicting or concurrent change; please retry", problem.getDetail());
    }
}
