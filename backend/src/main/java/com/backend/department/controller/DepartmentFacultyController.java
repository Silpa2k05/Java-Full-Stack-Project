package com.backend.department.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.backend.department.dto.BulkDeleteRequest;
import com.backend.department.service.DepartmentFacultyService;
import com.backend.faculty.dto.FacultyResponse;
import com.backend.faculty.dto.FacultyUpdateRequest;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/department/faculty")
@CrossOrigin(origins = "http://localhost:5173")
public class DepartmentFacultyController {

    private final DepartmentFacultyService departmentFacultyService;

    public DepartmentFacultyController(DepartmentFacultyService departmentFacultyService) {
        this.departmentFacultyService = departmentFacultyService;
    }

    @GetMapping
    public ResponseEntity<List<FacultyResponse>> getAllFaculty() {
        return ResponseEntity.ok(departmentFacultyService.getDepartmentFaculty());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FacultyResponse> getFacultyById(@PathVariable Long id) {
        return ResponseEntity.ok(departmentFacultyService.getDepartmentFacultyById(id));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<FacultyResponse> updateFaculty(
            @PathVariable Long id,
            @Valid @RequestBody FacultyUpdateRequest request) {
        return ResponseEntity.ok(departmentFacultyService.updateDepartmentFaculty(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFaculty(@PathVariable Long id) {
        departmentFacultyService.deleteDepartmentFaculty(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteFacultyBulk(
            @Valid @RequestBody BulkDeleteRequest request) {
        departmentFacultyService.deleteDepartmentFaculty(request.getIds());
        return ResponseEntity.noContent().build();
    }
}