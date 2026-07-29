package com.backend.admin.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.admin.dto.AdminDashboardResponse;
import com.backend.client.repository.ClientRepository;
import com.backend.department.repository.DepartmentRepository;
import com.backend.faculty.repository.FacultyRepository;
import com.backend.project.repository.ProjectRepository;
import com.backend.student.repository.StudentRepository;

@Service
@Transactional(readOnly = true)
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final ClientRepository clientRepository;
    private final ProjectRepository projectRepository;

    public AdminDashboardServiceImpl(
            StudentRepository studentRepository,
            FacultyRepository facultyRepository,
            DepartmentRepository departmentRepository,
            ClientRepository clientRepository,
            ProjectRepository projectRepository) {
        this.studentRepository = studentRepository;
        this.facultyRepository = facultyRepository;
        this.departmentRepository = departmentRepository;
        this.clientRepository = clientRepository;
        this.projectRepository = projectRepository;
    }

    @Override
    public AdminDashboardResponse getDashboard() {
        return AdminDashboardResponse.builder()
                .totalStudents(studentRepository.count())
                .totalFaculty(facultyRepository.count())
                .totalDepartments(departmentRepository.count())
                .totalClients(clientRepository.count())
                .totalProjects(projectRepository.count())
                .recentActivity("Platform activity updated successfully")
                .build();
    }
}
