package com.backend.department.auth;

import java.util.HashMap;
import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.backend.auth.jwt.JwtService;
import com.backend.auth.dto.LoginRequest;
import com.backend.auth.dto.LoginResponse;
import com.backend.auth.service.AuthProvider;
import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;

@Component
public class DepartmentAuthProvider implements AuthProvider {

    private final DepartmentRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public DepartmentAuthProvider(
            DepartmentRepository repository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public boolean supports(String role) {
        return "DEPARTMENT".equalsIgnoreCase(role);
    }

    public LoginResponse login(LoginRequest request) {

        Department department = repository
                .findByDepartmentId(request.getUsername())
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

        if (!passwordEncoder.matches(
                request.getPassword(),
                department.getPassword()
        )) {
            throw new RuntimeException("Invalid Password");
        }

        Map<String, Object> claims = new HashMap<>();

        claims.put("id", department.getDepartmentId());
        claims.put("name", department.getDepartmentName());
        claims.put("email", department.getEmail());

        String token = jwtService.generateToken(
                department.getDepartmentId(),
                "DEPARTMENT",
                claims
        );

        return LoginResponse.builder()
                .token(token)
                .role("DEPARTMENT")
                .userRole("DEPARTMENT")
                .id(String.valueOf(department.getId()))
                .userId(String.valueOf(department.getId()))
                .domainId(department.getDepartmentId())
                .name(department.getDepartmentName())
                .displayName(department.getDepartmentName())
                .email(department.getEmail())
                .build();
    }
}