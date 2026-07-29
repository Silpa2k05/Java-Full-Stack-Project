package com.backend.department.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentDashboardResponse {

    private String departmentName;
    private long totalFaculty;
    private long totalStudents;
    private String recentActivity;

}
