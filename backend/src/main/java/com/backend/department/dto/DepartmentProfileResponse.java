package com.backend.department.dto;

import java.time.LocalDateTime;

import com.backend.department.entity.Department;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DepartmentProfileResponse {

    private Long id;

    private String departmentId;
    private String departmentName;
    private String email;
    private String mobileNumber;
    private Department.Status status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static DepartmentProfileResponse fromEntity(Department department) {

        return DepartmentProfileResponse.builder()
                .id(department.getId())
                .departmentId(department.getDepartmentId())
                .departmentName(department.getDepartmentName())
                .email(department.getEmail())
                .mobileNumber(department.getMobileNumber())
                .status(department.getStatus())
                .createdAt(department.getCreatedAt())
                .updatedAt(department.getUpdatedAt())
                .build();
    }
}