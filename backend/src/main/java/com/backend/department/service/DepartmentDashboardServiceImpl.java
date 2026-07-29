package com.backend.department.service;

import org.springframework.stereotype.Service;

import com.backend.auth.security.CurrentUser;
import com.backend.department.dto.DepartmentDashboardResponse;
import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;
import com.backend.exception.ResourceNotFoundException;
import com.backend.faculty.repository.FacultyRepository;
import com.backend.student.repository.StudentRepository;

@Service
public class DepartmentDashboardServiceImpl implements DepartmentDashboardService {

    private final DepartmentRepository departmentRepository;
    private final FacultyRepository facultyRepository;
    private final StudentRepository studentRepository;

    public DepartmentDashboardServiceImpl(
            DepartmentRepository departmentRepository,
            FacultyRepository facultyRepository,
            StudentRepository studentRepository) {
        this.departmentRepository = departmentRepository;
        this.facultyRepository = facultyRepository;
        this.studentRepository = studentRepository;
    }

    @Override
    public DepartmentDashboardResponse getDashboard() {
        String departmentId = CurrentUser.getUsername();

        Department department = departmentRepository.findByDepartmentId(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        long totalFaculty = facultyRepository.findByDepartment(department).size();
        long totalStudents = studentRepository.findByDepartment(department).size();

        return DepartmentDashboardResponse.builder()
                .departmentName(department.getDepartmentName())
                .totalFaculty(totalFaculty)
                .totalStudents(totalStudents)
                .recentActivity("Your department data is up to date.")
                .build();
    }
}
