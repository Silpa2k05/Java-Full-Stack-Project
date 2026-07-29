package com.backend.department.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.backend.department.dto.ChangePasswordRequest;
import com.backend.department.dto.DepartmentProfileResponse;
import com.backend.department.dto.DepartmentProfileUpdateRequest;
import com.backend.department.dto.DepartmentRegisterRequest;
import com.backend.department.dto.DepartmentResponse;
import com.backend.department.service.DepartmentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/department")
@CrossOrigin(origins = "http://localhost:5173")
public class DepartmentController {

    private final DepartmentService service;

    public DepartmentController(
            DepartmentService service) {

        this.service = service;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody DepartmentRegisterRequest request) {

        return ResponseEntity.ok(
                service.register(request));

    }

    @GetMapping("/list")
    public ResponseEntity<List<DepartmentResponse>> getAllDepartments() {
        return ResponseEntity.ok(service.getAllDepartments());
    }

    @GetMapping("/me")
    public ResponseEntity<DepartmentProfileResponse> getMyProfile() {

        return ResponseEntity.ok(
                service.getMyProfile());

    }

    @PutMapping("/me")
    public ResponseEntity<DepartmentProfileResponse> updateMyProfile(
            @Valid @RequestBody DepartmentProfileUpdateRequest request) {

        return ResponseEntity.ok(
                service.updateMyProfile(request));
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @Valid @RequestBody ChangePasswordRequest request) {

        service.changePassword(request);

        return ResponseEntity.ok("Password changed successfully.");
    }


}