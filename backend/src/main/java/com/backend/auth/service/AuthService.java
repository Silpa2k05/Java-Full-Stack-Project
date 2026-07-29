package com.backend.auth.service;

import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;

import com.backend.auth.dto.LoginRequest;
import com.backend.auth.dto.LoginResponse;

@Service
public class AuthService {

    private final List<AuthProvider> providers;

    public AuthService(List<AuthProvider> providers) {
        this.providers = providers;
    }

    public LoginResponse login(LoginRequest request) {

        String requestedRole = normalizeRole(request.getRole());

        System.out.println("\n========== AUTH SERVICE ==========");
        System.out.println("Requested Role : " + request.getRole());
        System.out.println("Normalized Role: " + requestedRole);

        System.out.println("Available Providers:");
        providers.forEach(provider ->
                System.out.println(" - " + provider.getClass().getSimpleName()));

        AuthProvider selectedProvider = providers.stream()
                .filter(provider -> provider.supports(requestedRole))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Invalid role"));

        System.out.println("Selected Provider : "
                + selectedProvider.getClass().getSimpleName());

        return selectedProvider.login(request);
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return null;
        }

        String normalized = role.trim();

        if (normalized.toUpperCase(Locale.ROOT).startsWith("ROLE_")) {
            normalized = normalized.substring(5);
        }

        return normalized.toUpperCase(Locale.ROOT);
    }
}