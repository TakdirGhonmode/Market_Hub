package com.markethub.security.jwt;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

class JwtServiceTest {
    private static final String VALID_SECRET = "unit-test-secret-with-more-than-32-bytes-ok";

    @Test
    void createAndParseReturnsSubject() {
        JwtService jwt = new JwtService(VALID_SECRET, 30);
        String token = jwt.create("asha@example.com");
        assertEquals("asha@example.com", jwt.subject(token));
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService jwt = new JwtService(VALID_SECRET, 30);
        String token = jwt.create("asha@example.com");
        String tampered = token.substring(0, token.length() - 2) + "xx";
        assertThrows(JwtException.class, () -> jwt.subject(tampered));
    }

    @Test
    void rejectsBlankShortPlaceholderSecretsAndNonPositiveMinutes() {
        assertThrows(IllegalStateException.class, () -> new JwtService("   ", 30));
        assertThrows(IllegalStateException.class, () -> new JwtService("too-short-secret", 30));
        assertThrows(IllegalStateException.class, () -> new JwtService("REPLACE_WITH_ANY_LONG_ENOUGH_SECRET_123456", 30));
        assertThrows(IllegalStateException.class, () -> new JwtService("CHANGE_TO_SOMETHING_LONG_ENOUGH_1234567890", 30));
        assertThrows(IllegalStateException.class, () -> new JwtService(VALID_SECRET, 0));
        assertThrows(IllegalStateException.class, () -> new JwtService(VALID_SECRET, -5));
    }
}
