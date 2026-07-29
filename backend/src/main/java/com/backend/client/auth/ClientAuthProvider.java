package com.backend.client.auth;

import java.util.HashMap;
import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.backend.auth.jwt.JwtService;
import com.backend.auth.dto.LoginRequest;
import com.backend.auth.dto.LoginResponse;
import com.backend.auth.service.AuthProvider;
import com.backend.client.entity.Client;
import com.backend.client.repository.ClientRepository;

@Component
public class ClientAuthProvider implements AuthProvider {

    private final ClientRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public ClientAuthProvider(
            ClientRepository repository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Override
    public boolean supports(String role) {
        return "CLIENT".equalsIgnoreCase(role);
    }

    @Override
    public LoginResponse login(LoginRequest request) {

        Client client = repository
                .findByClientId(request.getUsername())
                .orElseThrow(() ->
                        new RuntimeException("Client not found"));

        if (!passwordEncoder.matches(
                request.getPassword(),
                client.getPassword()
        )) {
            throw new RuntimeException("Invalid Password");
        }

        Map<String, Object> claims = new HashMap<>();

        claims.put("id", client.getClientId());
        claims.put("name", client.getName());
        claims.put("email", client.getEmail());
        claims.put("type", client.getClientType() != null ? client.getClientType().getTypeName() : "CLIENT");

        String token = jwtService.generateToken(
                client.getClientId(),
                "CLIENT",
                claims
        );

        return LoginResponse.builder()
                .token(token)
                .role("CLIENT")
                .userRole("CLIENT")
                .id(String.valueOf(client.getId()))
                .userId(String.valueOf(client.getId()))
                .name(client.getName())
                .displayName(client.getName())
                .email(client.getEmail())
                .build();
    }
}