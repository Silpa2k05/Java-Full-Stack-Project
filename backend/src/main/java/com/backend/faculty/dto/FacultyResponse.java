package com.backend.faculty.dto;

import java.time.LocalDateTime;

import com.backend.faculty.entity.Faculty;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FacultyResponse {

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

    public static FacultyResponse fromEntity(Faculty faculty) {

        return FacultyResponse.builder()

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