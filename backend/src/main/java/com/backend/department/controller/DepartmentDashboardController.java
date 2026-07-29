package com.backend.department.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.backend.department.dto.DepartmentDashboardResponse;
import com.backend.department.service.DepartmentDashboardService;

@RestController
@RequestMapping("/api/department/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DepartmentDashboardController {

    private final DepartmentDashboardService dashboardService;

    public DepartmentDashboardController(DepartmentDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ResponseEntity<DepartmentDashboardResponse> getDashboard() {
        return ResponseEntity.ok(dashboardService.getDashboard());
    }
}