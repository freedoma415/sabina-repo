package com.example.AuthService;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

/**
 * Issues HS256-signed JWTs containing the username ("sub") and role ("ADMIN" or
 * "EMPLOYEE").
 * Secret key and shift duration (default 12 hours) are loaded from .env via
 * docker-compose.yml.
 */
@Service
public class JwtService {

    @Value("${SABINA_JWT_SECRET:}")
    private String jwtSecret;

    @Value("${SABINA_JWT_EXPIRATION_HOURS:12}")
    private long expirationHours;

    /**
     * Generates a signed JWT valid for the configured shift length (clamped between
     * 1 and 72 hours).
     */
    public String generateToken(String userName, String role) {
        long safeHours = Math.max(1L, Math.min(expirationHours, 72L));
        long nowMillis = System.currentTimeMillis();
        long expirationMillis = safeHours * 60L * 60L * 1000L;

        Map<String, Object> claims = new HashMap<>();
        claims.put("role", role != null ? role.toUpperCase() : "EMPLOYEE");

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(userName)
                .setIssuedAt(new Date(nowMillis))
                .setExpiration(new Date(nowMillis + expirationMillis))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * Derives a 256-bit HMAC signing key from SABINA_JWT_SECRET.
     * Supports both Base64-encoded secrets (>= 32 decoded bytes) and arbitrary
     * passphrase strings
     * (hashed via SHA-256) so editing .env never crashes startup.
     */
    private Key getSigningKey() {
        String trimmed = jwtSecret != null ? jwtSecret.trim() : "";
        if (trimmed.isEmpty()) {
            throw new IllegalStateException("SABINA_JWT_SECRET is not configured. Set it in your .env file.");
        }

        try {
            byte[] decoded = Decoders.BASE64.decode(trimmed);
            if (decoded.length >= 32) {
                return Keys.hmacShaKeyFor(decoded);
            }
        } catch (IllegalArgumentException ignored) {
            // Non-Base64 passphrase: fall back to SHA-256 derivation below
        }

        try {
            byte[] hashed = MessageDigest.getInstance("SHA-256")
                    .digest(trimmed.getBytes(StandardCharsets.UTF_8));
            return Keys.hmacShaKeyFor(hashed);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable for JWT signing key derivation", e);
        }
    }
}