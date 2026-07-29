package com.backend.department.service;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.auth.security.CurrentUser;
import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;
import com.backend.exception.ResourceNotFoundException;
import com.backend.faculty.dto.FacultyResponse;
import com.backend.faculty.dto.FacultyUpdateRequest;
import com.backend.faculty.entity.Faculty;
import com.backend.faculty.repository.FacultyRepository;

@Service
@Transactional
public class DepartmentFacultyServiceImpl implements DepartmentFacultyService {

    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;

    public DepartmentFacultyServiceImpl(
            FacultyRepository facultyRepository,
            DepartmentRepository departmentRepository) {
        this.facultyRepository = facultyRepository;
        this.departmentRepository = departmentRepository;
    }

    private Department getCurrentDepartment() {
        String departmentId = CurrentUser.getUsername();
        return departmentRepository.findByDepartmentId(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<FacultyResponse> getDepartmentFaculty() {
        Department department = getCurrentDepartment();
        return facultyRepository.findByDepartment(department)
                .stream()
                .map(FacultyResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public FacultyResponse getDepartmentFacultyById(Long id) {
        Department department = getCurrentDepartment();
        Faculty faculty = facultyRepository.findByIdAndDepartment(id, department)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found"));
        return FacultyResponse.fromEntity(faculty);
    }

    @Override
    public FacultyResponse updateDepartmentFaculty(Long id, FacultyUpdateRequest request) {
        Department department = getCurrentDepartment();
        Faculty faculty = facultyRepository.findByIdAndDepartment(id, department)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found"));

        if (request.getName() != null && !request.getName().isBlank()) {
            faculty.setName(request.getName());
        }

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            faculty.setEmail(request.getEmail());
        }

        if (request.getMobileNumber() != null && !request.getMobileNumber().isBlank()) {
            faculty.setMobileNumber(request.getMobileNumber());
        }

        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            faculty.setStatus(Faculty.Status.valueOf(request.getStatus().toUpperCase()));
        }

        Faculty saved = facultyRepository.save(faculty);
        return FacultyResponse.fromEntity(saved);
    }

    @Override
    public void deleteDepartmentFaculty(Long id) {
        Department department = getCurrentDepartment();
        Faculty faculty = facultyRepository.findByIdAndDepartment(id, department)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found"));
        facultyRepository.delete(faculty);
    }

    @Override
    public void deleteDepartmentFaculty(List<Long> ids) {
        Department department = getCurrentDepartment();
        List<Faculty> faculty = facultyRepository.findAllById(ids);
        if (faculty.isEmpty()) {
            throw new ResourceNotFoundException("No faculty found for the provided ids");
        }
        boolean invalid = faculty.stream()
                .anyMatch(item -> !Objects.equals(item.getDepartment().getId(), department.getId()));
        if (invalid) {
            throw new ResourceNotFoundException("One or more selected faculty records do not belong to this department.");
        }
        facultyRepository.deleteAll(faculty);
    }
}