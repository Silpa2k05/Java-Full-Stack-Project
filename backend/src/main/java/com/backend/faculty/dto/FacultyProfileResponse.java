package com.backend.faculty.dto;

import java.time.LocalDateTime;

import com.backend.faculty.entity.Faculty;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class FacultyProfileResponse {

    private Long id;

    private String facultyId;

    private String name;

    private String email;

    private String mobileNumber;

    private Long departmentId;

    private String departmentName;

    private Faculty.Status status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public static FacultyProfileResponse fromEntity(
            Faculty faculty) {

        return FacultyProfileResponse.builder()
                .id(faculty.getId())
                .facultyId(faculty.getFacultyId())
                .name(faculty.getName())
                .email(faculty.getEmail())
                .mobileNumber(faculty.getMobileNumber())
                .departmentId(faculty.getDepartment().getId())
                .departmentName(faculty.getDepartment().getDepartmentName())
                .status(faculty.getStatus())
                .createdAt(faculty.getCreatedAt())
                .updatedAt(faculty.getUpdatedAt())
                .build();
    }

}