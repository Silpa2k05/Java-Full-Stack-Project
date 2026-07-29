package com.backend.student.auth;

import java.util.HashMap;
import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.backend.auth.jwt.JwtService;
import com.backend.auth.dto.LoginRequest;
import com.backend.auth.dto.LoginResponse;
import com.backend.auth.service.AuthProvider;
import com.backend.student.entity.Student;
import com.backend.student.repository.StudentRepository;

@Component
public class StudentAuthProvider implements AuthProvider {

    private final StudentRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public StudentAuthProvider(
            StudentRepository repository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Override
    public boolean supports(String role) {
        return "STUDENT".equalsIgnoreCase(role);
    }

    @Override
    public LoginResponse login(LoginRequest request) {

        Student student = repository
                .findByStudentId(request.getUsername())
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        if (!passwordEncoder.matches(
                request.getPassword(),
                student.getPassword()
        )) {
            throw new RuntimeException("Invalid Password");
        }

        Map<String, Object> claims = new HashMap<>();

        claims.put("id", student.getStudentId());
        claims.put("name", student.getName());
        claims.put("email", student.getEmail());
        claims.put("departmentId", student.getDepartment().getDepartmentId());
        claims.put("passingYear", student.getPassingYear());

        String token = jwtService.generateToken(
                student.getStudentId(),
                "STUDENT",
                claims
        );

        return LoginResponse.builder()
                .token(token)
                .role("STUDENT")
                .userRole("STUDENT")
                .id(String.valueOf(student.getId()))
                .userId(String.valueOf(student.getId()))
                .domainId(student.getStudentId())
                .name(student.getName())
                .displayName(student.getName())
                .email(student.getEmail())
                .build();
    }
}