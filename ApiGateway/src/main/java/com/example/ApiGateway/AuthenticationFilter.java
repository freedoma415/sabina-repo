package com.example.ApiGateway;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import reactor.core.publisher.Mono;

/**
 * Global API Gateway JWT filter with strict ADMIN role enforcement.
 * - Allows CORS preflight (OPTIONS) and exact /auth/login requests.
 * - Validates Bearer JWT signature and expiration (returns 401 Unauthorized on
 * failure).
 * - Blocks non-ADMIN tokens with 403 Forbidden on protected catalog, restock,
 * void, and write-off routes
 * while keeping checkout routes (inventory deduct, stock sync, and receipt
 * creation) open to Employees.
 */
@Component
public class AuthenticationFilter implements GlobalFilter, Ordered {

    @Value("${SABINA_JWT_SECRET:}")
    private String jwtSecret;

    @Value("${SABINA_ADMIN_USERNAME:}")
    private String adminUsername;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {

        HttpMethod method = exchange.getRequest().getMethod();

        // 1. Ignore CORS pre-flight requests so CorsWebFilter responds cleanly
        if (HttpMethod.OPTIONS.equals(method)) {
            return chain.filter(exchange);
        }

        String path = exchange.getRequest().getURI().getPath();

        // 2. Public Door (login and offline recovery-key password reset)
        if ("/auth/login".equals(path)
                || "/auth/login/".equals(path)
                || "/auth/reset-password".equals(path)
                || "/auth/reset-password/".equals(path)) {
            return chain.filter(exchange);
        }

        // 3. Require & validate Bearer JWT
        String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return exchange.getResponse().setComplete();
        }

        String token = authHeader.substring(7).trim();
        Claims claims;
        try {
            claims = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (Exception e) {
            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return exchange.getResponse().setComplete();
        }

        // 4. Resolve verified user identity and role from signed JWT claims
        String subject = claims.getSubject() != null ? claims.getSubject() : "";
        String role = claims.get("role", String.class);
        if (role == null || role.isBlank()) {
            // Fallback for older tokens without explicit role claim
            String cfgAdmin = adminUsername != null ? adminUsername.trim() : "";
            role = (!cfgAdmin.isEmpty() && cfgAdmin.equalsIgnoreCase(subject)) ? "ADMIN" : "EMPLOYEE";
        }

        // 5. Enforce ADMIN-only backend routes (returns 403 Forbidden for Employees)
        if (requiresAdminRole(method, path) && !"ADMIN".equalsIgnoreCase(role)) {
            exchange.getResponse().setStatusCode(HttpStatus.FORBIDDEN);
            return exchange.getResponse().setComplete();
        }

        // 6. Strip any client-spoofed identity headers and forward verified user/role
        // downstream
        String verifiedRole = role.toUpperCase();
        ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                .headers(headers -> {
                    headers.remove("X-Auth-User");
                    headers.remove("X-Auth-Role");
                    headers.add("X-Auth-User", subject);
                    headers.add("X-Auth-Role", verifiedRole);
                })
                .build();

        return chain.filter(exchange.mutate().request(mutatedRequest).build());
    }

    /**
     * Defines all endpoints restricted strictly to ADMIN tokens.
     * Employee-accessible checkout routes remain open:
     * - GET /api/products/**, GET /api/inventory/**, GET /api/orders/**
     * - POST /api/inventory/deduct
     * - PUT /api/products/{productId}/stock (keeps products.stock synced after
     * checkout)
     * - POST /api/orders, POST /api/orders/receipts
     */
    private boolean requiresAdminRole(HttpMethod method, String path) {
        if (method == null || path == null) {
            return false;
        }

        // Product catalog mutations (Add, Edit, Delete) — allow PUT
        // /api/products/{id}/stock for checkout sync
        if (path.equals("/api/products") || path.startsWith("/api/products/")) {
            if (HttpMethod.POST.equals(method) || HttpMethod.DELETE.equals(method)) {
                return true;
            }
            if (HttpMethod.PUT.equals(method) && !path.endsWith("/stock")) {
                return true;
            }
        }

        // Inventory restock, customer returns/voids, and delete
        if (path.equals("/api/inventory/add") || path.equals("/api/inventory/return")) {
            return HttpMethod.POST.equals(method);
        }
        if (path.startsWith("/api/inventory/") && HttpMethod.DELETE.equals(method)) {
            return true;
        }

        // Receipt voids and damaged/expired write-off logging
        if (path.startsWith("/api/orders/receipts/") && path.endsWith("/void")) {
            return HttpMethod.POST.equals(method);
        }
        if (path.equals("/api/orders/writeoffs") || path.startsWith("/api/orders/writeoffs/")) {
            return HttpMethod.POST.equals(method)
                    || HttpMethod.PUT.equals(method)
                    || HttpMethod.DELETE.equals(method);
        }

        // Auth account management (Admin-only password updates & account listing)
        if (path.equals("/auth/accounts") || path.equals("/auth/change-password")) {
            return true;
        }

        return false;
    }

    /**
     * Matches JwtService key derivation so both Base64 keys and arbitrary secrets
     * work identically.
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
        } catch (RuntimeException ignored) {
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

    @Override
    public int getOrder() {
        // -1 ensures this filter runs AFTER CorsWebFilter so CORS headers are always
        // applied
        return -1;
    }
}