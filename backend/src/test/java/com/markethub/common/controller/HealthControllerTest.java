package com.markethub.common.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;

@ExtendWith(MockitoExtension.class)
class HealthControllerTest {
    @Mock JdbcTemplate jdbc;

    @Test
    void returnsUpWhenDatabaseResponds() {
        when(jdbc.queryForObject("select 1", Integer.class)).thenReturn(1);
        var res = new HealthController(jdbc).health();
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertEquals(Map.of("status", "UP", "database", "UP"), res.getBody());
    }

    @Test
    void returns503DownWhenDatabaseFails() {
        when(jdbc.queryForObject("select 1", Integer.class))
                .thenThrow(new DataAccessResourceFailureException("db down"));
        var res = new HealthController(jdbc).health();
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, res.getStatusCode());
        assertEquals(Map.of("status", "DOWN", "database", "DOWN"), res.getBody());
    }
}
