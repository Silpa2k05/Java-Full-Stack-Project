package com.backend.admin.auth;

import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.backend.auth.dto.LoginRequest;
import com.backend.auth.dto.LoginResponse;
import com.backend.auth.service.AuthProvider;
import com.backend.config.AdminProperties;
import com.backend.auth.jwt.JwtService;

@Component
public class AdminAuthProvider implements AuthProvider {

    private final AdminProperties adminProperties;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AdminAuthProvider(
            AdminProperties adminProperties,
            JwtService jwtService,
            PasswordEncoder passwordEncoder) {

        this.adminProperties = adminProperties;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public boolean supports(String role) {
        return "college".equalsIgnoreCase(role);
    }

    @Override
    public LoginResponse login(LoginRequest request) {

        if (!adminProperties.getUsername().equalsIgnoreCase(request.getUsername())) {
            throw new RuntimeException("Invalid username");
        }

        if (!passwordEncoder.matches(
                request.getPassword(),
                adminProperties.getPassword())) {

            throw new RuntimeException("Invalid password");
        }

        String token = jwtService.generateToken(
                adminProperties.getUsername(),
                "ROLE_COLLEGE",
                Map.of(
                        "id", "ADMIN",
                        "name", "College Admin",
                        "role", "ROLE_COLLEGE"
                )
        );

        return LoginResponse.builder()
                .token(token)
                .role("COLLEGE")
                .userRole("COLLEGE")
                .id("1")
                .userId("1")
                .name("College Admin")
                .displayName("College Admin")
                .email("admin@college.edu")
                .build();
    }
}