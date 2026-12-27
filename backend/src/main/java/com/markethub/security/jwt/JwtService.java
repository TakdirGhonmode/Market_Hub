package com.markethub.security.jwt;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Locale;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private final SecretKey key;
    private final long minutes;

    public JwtService(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.minutes}") long minutes) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("JWT_SECRET must be set via environment variable");
        }
        String normalized = secret.trim();
        String upper = normalized.toUpperCase(Locale.ROOT);
        if (upper.startsWith("REPLACE_") || upper.startsWith("CHANGE_") || upper.contains("YOUR_OWN_RANDOM_SECRET")) {
            throw new IllegalStateException("JWT_SECRET must not use a placeholder value");
        }
        byte[] keyBytes = normalized.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            throw new IllegalStateException("JWT_SECRET must be at least 32 bytes long");
        }
        if (minutes <= 0) {
            throw new IllegalStateException("JWT_MINUTES must be greater than 0");
        }
        this.key = Keys.hmacShaKeyFor(keyBytes);
        this.minutes = minutes;
    }

    public String create(String email) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(email)
                .issuedAt(new Date(now))
                .expiration(new Date(now + minutes * 60_000))
                .signWith(key)
                .compact();
    }

    /** Throws JwtException if the signature is invalid or the token expired. */
    public String subject(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }
}
