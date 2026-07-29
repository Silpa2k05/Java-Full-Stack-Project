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
import com.backend.department.service.DepartmentStudentService;
import com.backend.student.dto.StudentResponse;
import com.backend.student.dto.StudentUpdateRequest;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/department/students")
@CrossOrigin(origins = "http://localhost:5173")
public class DepartmentStudentController {

    private final DepartmentStudentService departmentStudentService;

    public DepartmentStudentController(DepartmentStudentService departmentStudentService) {
        this.departmentStudentService = departmentStudentService;
    }

    @GetMapping
    public ResponseEntity<List<StudentResponse>> getAllStudents() {
        return ResponseEntity.ok(departmentStudentService.getDepartmentStudents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentResponse> getStudentById(@PathVariable Long id) {
        return ResponseEntity.ok(departmentStudentService.getDepartmentStudentById(id));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<StudentResponse> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentUpdateRequest request) {
        return ResponseEntity.ok(departmentStudentService.updateDepartmentStudent(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        departmentStudentService.deleteDepartmentStudent(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteStudentsBulk(
            @Valid @RequestBody BulkDeleteRequest request) {
        departmentStudentService.deleteDepartmentStudents(request.getIds());
        return ResponseEntity.noContent().build();
    }
}