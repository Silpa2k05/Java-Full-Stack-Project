package com.backend.faculty.auth;

import java.util.HashMap;
import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.backend.auth.jwt.JwtService;
import com.backend.auth.dto.LoginRequest;
import com.backend.auth.dto.LoginResponse;
import com.backend.faculty.entity.Faculty;
import com.backend.faculty.repository.FacultyRepository;
import com.backend.auth.service.AuthProvider;

@Component
public class FacultyAuthProvider implements AuthProvider {

    private final FacultyRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public FacultyAuthProvider(
            FacultyRepository repository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Override
    public boolean supports(String role) {
        return "FACULTY".equalsIgnoreCase(role);
    }

    @Override
    public LoginResponse login(LoginRequest request) {

        Faculty faculty = repository
                .findByFacultyId(request.getUsername())
                .orElseThrow(() ->
                        new RuntimeException("Faculty not found"));

        if (!passwordEncoder.matches(
                request.getPassword(),
                faculty.getPassword()
        )) {
            throw new RuntimeException("Invalid Password");
        }

        Map<String, Object> claims = new HashMap<>();

        claims.put("id", faculty.getFacultyId());
        claims.put("name", faculty.getName());
        claims.put("email", faculty.getEmail());
        claims.put("departmentId", faculty.getDepartment().getDepartmentId());

        String token = jwtService.generateToken(
                faculty.getFacultyId(),
                "FACULTY",
                claims
        );

        return LoginResponse.builder()
                .token(token)
                .role("FACULTY")
                .userRole("FACULTY")
                .id(String.valueOf(faculty.getId()))
                .userId(String.valueOf(faculty.getId()))
                .domainId(faculty.getFacultyId())
                .name(faculty.getName())
                .displayName(faculty.getName())
                .email(faculty.getEmail())
                .build();
    }
}