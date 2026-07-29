package com.backend.admin.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.backend.admin.dto.BulkDeleteRequest;
import com.backend.admin.service.faculty.AdminFacultyService;
import com.backend.faculty.dto.FacultyResponse;
import com.backend.faculty.dto.FacultyUpdateRequest;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/faculty")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminFacultyController {

    private final AdminFacultyService adminFacultyService;

    public AdminFacultyController(AdminFacultyService adminFacultyService) {
        this.adminFacultyService = adminFacultyService;
    }

    @GetMapping
    public ResponseEntity<List<FacultyResponse>> getAllFaculty() {
        return ResponseEntity.ok(adminFacultyService.getAllFaculty());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FacultyResponse> getFacultyById(@PathVariable Long id) {
        return ResponseEntity.ok(adminFacultyService.getFacultyById(id));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<FacultyResponse> updateFaculty(
            @PathVariable Long id,
            @Valid @RequestBody FacultyUpdateRequest request) {
        return ResponseEntity.ok(adminFacultyService.updateFaculty(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFaculty(@PathVariable Long id) {
        adminFacultyService.deleteFaculty(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteFacultyMembers(
            @Valid @RequestBody BulkDeleteRequest request) {
        adminFacultyService.deleteFacultyMembers(request.getIds());
        return ResponseEntity.noContent().build();
    }

}

