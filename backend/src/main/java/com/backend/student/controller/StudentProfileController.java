package com.backend.student.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.backend.student.dto.StudentChangePasswordRequest;
import com.backend.student.dto.StudentProfileUpdateRequest;
import com.backend.student.dto.StudentResponse;
import com.backend.student.service.StudentService;

@RestController
@RequestMapping("/api/student")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentProfileController {

    private final StudentService studentService;

    public StudentProfileController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/me")
    public ResponseEntity<StudentResponse> getMyProfile() {
        return ResponseEntity.ok(studentService.getMyProfile());
    }

    @PutMapping("/me")
    public ResponseEntity<StudentResponse> updateMyProfile(
            @RequestBody StudentProfileUpdateRequest request) {
        return ResponseEntity.ok(studentService.updateMyProfile(request));
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody StudentChangePasswordRequest request) {
        studentService.changePassword(request);
        return ResponseEntity.ok("Password changed successfully.");
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentResponse> getStudentById(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }
}
