package com.backend.admin.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.backend.admin.dto.BulkDeleteRequest;
import com.backend.admin.service.department.AdminDepartmentService;
import com.backend.department.dto.DepartmentResponse;
import com.backend.department.dto.DepartmentUpdateRequest;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/departments")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminDepartmentController {

    private final AdminDepartmentService adminDepartmentService;

    public AdminDepartmentController(
            AdminDepartmentService adminDepartmentService) {

        this.adminDepartmentService = adminDepartmentService;
    }

    /**
     * Get All Departments
     */
    @GetMapping
    public ResponseEntity<List<DepartmentResponse>> getAllDepartments() {

        return ResponseEntity.ok(
                adminDepartmentService.getAllDepartments());

    }

    /**
     * Get Department By ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<DepartmentResponse> getDepartmentById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminDepartmentService.getDepartmentById(id));

    }

    /**
     * Update Department
     */
    @PatchMapping("/{id}")
    public ResponseEntity<DepartmentResponse> updateDepartment(

            @PathVariable Long id,

            @Valid
            @RequestBody DepartmentUpdateRequest request) {

        return ResponseEntity.ok(
                adminDepartmentService.updateDepartment(id, request));

    }

    /**
     * Activate Department
     */
    @PatchMapping("/{id}/activate")
    public ResponseEntity<DepartmentResponse> activateDepartment(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminDepartmentService.activateDepartment(id));

    }

    /**
     * Deactivate Department
     */
    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<DepartmentResponse> deactivateDepartment(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                adminDepartmentService.deactivateDepartment(id));

    }

    /**
     * Delete Department
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepartment(
            @PathVariable Long id) {

        adminDepartmentService.deleteDepartment(id);

        return ResponseEntity.noContent().build();

    }

    /**
     * Bulk Delete Departments
     */
    @DeleteMapping
    public ResponseEntity<Void> deleteDepartments(
            @Valid @RequestBody BulkDeleteRequest request) {

        adminDepartmentService.deleteDepartments(request.getIds());

        return ResponseEntity.noContent().build();

    }

}