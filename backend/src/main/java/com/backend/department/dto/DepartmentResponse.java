package com.backend.department.dto;

import java.time.LocalDateTime;

import com.backend.department.entity.Department;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentResponse {

    private Long id;

    private String departmentId;

    private String departmentName;

    private String email;

    private String mobileNumber;

    private Department.Status status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public static DepartmentResponse fromEntity(Department department) {

        return DepartmentResponse.builder()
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