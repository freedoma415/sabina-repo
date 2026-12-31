package com.example.AuthService;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Authenticates Admin and Employee accounts against credentials loaded from
 * .env
 * and returns a signed JWT containing the verified role claim.
 */
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private JwtService jwtService;

    @Value("${SABINA_ADMIN_USERNAME:}")
    private String adminUsername;

    @Value("${SABINA_ADMIN_PASSWORD:}")
    private String adminPassword;

    @Value("${SABINA_EMPLOYEE_USERNAME:}")
    private String employeeUsername;

    @Value("${SABINA_EMPLOYEE_PASSWORD:}")
    private String employeePassword;

    /** Constant-time string comparison to avoid timing leaks on password checks. */
    private boolean secureEquals(String expected, String provided) {
        if (expected == null || expected.isEmpty() || provided == null) {
            return false;
        }
        return MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                provided.getBytes(StandardCharsets.UTF_8));
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(
            @RequestParam String username,
            @RequestParam String password) {

        String trimmedUser = username != null ? username.trim() : "";
        String cfgAdminUser = adminUsername != null ? adminUsername.trim() : "";
        String cfgEmpUser = employeeUsername != null ? employeeUsername.trim() : "";

        // Admin account (full access: Sell, Restock, Write-Off, Add, Edit, Delete,
        // Void, Profit)
        if (!cfgAdminUser.isEmpty()
                && cfgAdminUser.equalsIgnoreCase(trimmedUser)
                && secureEquals(adminPassword, password)) {
            return ResponseEntity.ok(jwtService.generateToken(cfgAdminUser, "ADMIN"));
        }

        // Employee account (counter access only: Browse, Scan, Checkout & Print
        // Receipts)
        if (!cfgEmpUser.isEmpty()
                && cfgEmpUser.equalsIgnoreCase(trimmedUser)
                && secureEquals(employeePassword, password)) {
            return ResponseEntity.ok(jwtService.generateToken(cfgEmpUser, "EMPLOYEE"));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body("Invalid username or password");
    }
}