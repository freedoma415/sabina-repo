package com.example.AuthService;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Authenticates Admin and Employee accounts against MySQL (auth_db.auth_users).
 * On first boot, automatically seeds ADMIN and EMPLOYEE accounts from .env so
 * existing logins work immediately.
 * Admins can then update Admin or Employee passwords directly from the UI via
 * POST /auth/change-password.
 */
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private JwtService jwtService;

    @Autowired
    private AuthUserRepository userRepository;

    @Autowired
    private PasswordHashService passwordHashService;

    @Value("${SABINA_ADMIN_USERNAME:}")
    private String adminUsername;

    @Value("${SABINA_ADMIN_PASSWORD:}")
    private String adminPassword;

    @Value("${SABINA_EMPLOYEE_USERNAME:}")
    private String employeeUsername;

    @Value("${SABINA_EMPLOYEE_PASSWORD:}")
    private String employeePassword;

    @Value("${SABINA_RECOVERY_KEY:}")
    private String recoveryKey;

    /**
     * Seeds ADMIN and EMPLOYEE into MySQL on first startup if they do not exist
     * yet.
     */
    @EventListener(ApplicationReadyEvent.class)
    public void seedDefaultAccountsIfMissing() {
        seedAccount("ADMIN", adminUsername, adminPassword);
        seedAccount("EMPLOYEE", employeeUsername, employeePassword);
    }

    private void seedAccount(String role, String configuredUser, String configuredPass) {
        String cleanUser = configuredUser != null ? configuredUser.trim() : "";
        if (cleanUser.isEmpty() || configuredPass == null || configuredPass.isEmpty()) {
            return;
        }
        if (userRepository.findByRoleIgnoreCase(role).isEmpty()) {
            AuthUser user = new AuthUser(cleanUser, role, passwordHashService.hash(configuredPass));
            userRepository.save(user);
            System.out.println("🔐 [AUTH] Seeded " + role + " account in MySQL: " + cleanUser);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(
            @RequestParam String username,
            @RequestParam String password) {

        String trimmedUser = username != null ? username.trim() : "";
        if (trimmedUser.isEmpty() || password == null || password.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid username or password");
        }

        Optional<AuthUser> found = userRepository.findByUsernameIgnoreCase(trimmedUser);
        if (found.isPresent() && passwordHashService.matches(password, found.get().getPasswordHash())) {
            AuthUser user = found.get();
            return ResponseEntity.ok(jwtService.generateToken(user.getUsername(), user.getRole()));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body("Invalid username or password");
    }

    /**
     * Returns non-sensitive account info (username, role, updatedAt) for the Admin
     * settings modal.
     */
    @GetMapping("/accounts")
    public ResponseEntity<?> listAccounts(
            @RequestHeader(value = "X-Auth-Role", required = false) String callerRole) {
        if (!"ADMIN".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Admin access required.");
        }

        List<Map<String, Object>> accounts = userRepository.findAll().stream()
                .map(u -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("username", u.getUsername());
                    row.put("role", u.getRole());
                    row.put("updatedAt", u.getUpdatedAt() != null ? u.getUpdatedAt().toString() : "");
                    return row;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(accounts);
    }

    /**
     * Allows a verified ADMIN to change either the ADMIN or EMPLOYEE password in
     * MySQL.
     * Always verifies the Admin's current password first to protect against
     * unattended terminals.
     */
    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @RequestHeader(value = "X-Auth-Role", required = false) String callerRole,
            @RequestBody ChangePasswordRequest request) {

        if (!"ADMIN".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Only Admin can change passwords."));
        }

        if (request == null
                || request.getCurrentAdminPassword() == null || request.getCurrentAdminPassword().isEmpty()
                || request.getNewPassword() == null || request.getNewPassword().trim().length() < 4) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error",
                            "Current Admin password and a new password (min 4 characters) are required."));
        }

        // Verify caller knows the current Admin password
        Optional<AuthUser> adminOpt = userRepository.findByRoleIgnoreCase("ADMIN");
        if (adminOpt.isEmpty()
                || !passwordHashService.matches(request.getCurrentAdminPassword(), adminOpt.get().getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Current Admin password is incorrect."));
        }

        String targetRole = (request.getTargetRole() != null && !request.getTargetRole().isBlank())
                ? request.getTargetRole().trim().toUpperCase()
                : "ADMIN";

        if (!"ADMIN".equals(targetRole) && !"EMPLOYEE".equals(targetRole)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid target role. Use ADMIN or EMPLOYEE."));
        }

        Optional<AuthUser> targetOpt = userRepository.findByRoleIgnoreCase(targetRole);
        if (targetOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Account not found for role: " + targetRole));
        }

        AuthUser target = targetOpt.get();
        target.setPasswordHash(passwordHashService.hash(request.getNewPassword()));
        target.setUpdatedAt(LocalDateTime.now());
        userRepository.save(target);

        System.out.println(
                "🔑 [AUTH] Password updated in MySQL for " + target.getRole() + " (" + target.getUsername() + ")");
        return ResponseEntity.ok(Map.of(
                "message", target.getRole() + " (" + target.getUsername() + ") password updated successfully."));
    }

    /**
     * Offline Forgot-Password reset (no JWT required).
     * Verifies SABINA_RECOVERY_KEY from .env (or falls back to
     * SABINA_ADMIN_PASSWORD in .env
     * if SABINA_RECOVERY_KEY is not set) before updating the MySQL password hash.
     */
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody ResetPasswordRequest request) {
        if (request == null
                || request.getRecoveryKey() == null || request.getRecoveryKey().isEmpty()
                || request.getNewPassword() == null || request.getNewPassword().trim().length() < 4) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Recovery key and a new password (min 4 characters) are required."));
        }

        String configuredKey = (recoveryKey != null && !recoveryKey.isBlank())
                ? recoveryKey.trim()
                : (adminPassword != null ? adminPassword : "");

        if (configuredKey.isEmpty() || !constantTimeEquals(request.getRecoveryKey().trim(), configuredKey)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid recovery key. Check SABINA_RECOVERY_KEY in your .env file."));
        }

        String targetRole = (request.getTargetRole() != null && !request.getTargetRole().isBlank())
                ? request.getTargetRole().trim().toUpperCase()
                : "ADMIN";

        if (!"ADMIN".equals(targetRole) && !"EMPLOYEE".equals(targetRole)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid target role. Use ADMIN or EMPLOYEE."));
        }

        Optional<AuthUser> targetOpt = userRepository.findByRoleIgnoreCase(targetRole);
        if (targetOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Account not found for role: " + targetRole));
        }

        AuthUser target = targetOpt.get();
        target.setPasswordHash(passwordHashService.hash(request.getNewPassword()));
        target.setUpdatedAt(LocalDateTime.now());
        userRepository.save(target);

        System.out.println("🔓 [AUTH] Password reset via recovery key for " + target.getRole() + " ("
                + target.getUsername() + ")");
        return ResponseEntity.ok(Map.of(
                "message", target.getRole() + " (" + target.getUsername() + ") password reset! You can sign in now."));
    }

    private boolean constantTimeEquals(String a, String b) {
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8),
                b.getBytes(StandardCharsets.UTF_8));
    }

    public static class ChangePasswordRequest {
        private String targetRole;
        private String currentAdminPassword;
        private String newPassword;

        public String getTargetRole() {
            return targetRole;
        }

        public void setTargetRole(String targetRole) {
            this.targetRole = targetRole;
        }

        public String getCurrentAdminPassword() {
            return currentAdminPassword;
        }

        public void setCurrentAdminPassword(String currentAdminPassword) {
            this.currentAdminPassword = currentAdminPassword;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }

    public static class ResetPasswordRequest {
        private String targetRole;
        private String recoveryKey;
        private String newPassword;

        public String getTargetRole() {
            return targetRole;
        }

        public void setTargetRole(String targetRole) {
            this.targetRole = targetRole;
        }

        public String getRecoveryKey() {
            return recoveryKey;
        }

        public void setRecoveryKey(String recoveryKey) {
            this.recoveryKey = recoveryKey;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }
}