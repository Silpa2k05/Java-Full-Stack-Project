package com.backend.faculty.controller;


import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.backend.faculty.dto.ChangePasswordRequest;
import com.backend.faculty.dto.FacultyProfileResponse;
import com.backend.faculty.dto.FacultyProfileUpdateRequest;
import com.backend.faculty.dto.FacultyRequest;
import com.backend.faculty.dto.FacultyResponse;
import com.backend.faculty.service.FacultyService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/faculty")
@CrossOrigin(origins="http://localhost:5173")
public class FacultyController {


    private final FacultyService service;


    public FacultyController(
            FacultyService service
    ){
        this.service = service;
    }



    /*
     * Create Faculty
     * Department only
     */
    @PostMapping
    public ResponseEntity<FacultyResponse> create(
            @Valid @RequestBody FacultyRequest request
    ){

        return ResponseEntity.ok(
                service.createFaculty(request)
        );

    }



    /*
     * Get all faculties
     * Current department only
     */
    @GetMapping
    public ResponseEntity<List<FacultyResponse>> getAll(){

        return ResponseEntity.ok(
                service.getAllFaculties()
        );

    }



    /*
     * Get faculty by id
     * Current department only
     */
    @GetMapping("/{id}")
    public ResponseEntity<FacultyResponse> getById(
            @PathVariable Long id
    ){

        return ResponseEntity.ok(
                service.getFacultyById(id)
        );

    }

    @GetMapping("/me")
    public ResponseEntity<FacultyProfileResponse> getMyProfile() {
        return ResponseEntity.ok(service.getMyProfile());
    }

    @PutMapping("/me")
    public ResponseEntity<FacultyProfileResponse> updateMyProfile(
            @RequestBody FacultyProfileUpdateRequest request) {
        return ResponseEntity.ok(service.updateMyProfile(request));
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody ChangePasswordRequest request) {
        service.changePassword(request);
        return ResponseEntity.ok("Password changed successfully.");
    }

}