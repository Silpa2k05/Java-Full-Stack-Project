package com.backend.admin.service.faculty;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;
import com.backend.exception.ResourceNotFoundException;
import com.backend.faculty.dto.FacultyResponse;
import com.backend.faculty.dto.FacultyUpdateRequest;
import com.backend.faculty.entity.Faculty;
import com.backend.faculty.repository.FacultyRepository;

@Service
@Transactional
public class AdminFacultyServiceImpl implements AdminFacultyService {

    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;

    public AdminFacultyServiceImpl(
            FacultyRepository facultyRepository,
            DepartmentRepository departmentRepository) {
        this.facultyRepository = facultyRepository;
        this.departmentRepository = departmentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<FacultyResponse> getAllFaculty() {
        return facultyRepository.findAll()
                .stream()
                .map(FacultyResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public FacultyResponse getFacultyById(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found"));

        return FacultyResponse.fromEntity(faculty);
    }

    @Override
    public FacultyResponse updateFaculty(Long id, FacultyUpdateRequest request) {
        Faculty faculty = facultyRepository.findById(id)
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

        if (request.getDepartmentId() != null && !request.getDepartmentId().isBlank()) {
            Department department = departmentRepository.findByDepartmentId(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            faculty.setDepartment(department);
        }

        if (request.getStatus() != null) {
            faculty.setStatus(Faculty.Status.valueOf(request.getStatus().toUpperCase()));
        }

        Faculty saved = facultyRepository.save(faculty);

        return FacultyResponse.fromEntity(saved);
    }

    @Override
    public void deleteFaculty(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found"));

        facultyRepository.delete(faculty);
    }

    @Override
    public void deleteFacultyMembers(List<Long> ids) {
        List<Faculty> faculty = facultyRepository.findAllById(ids);

        if (faculty.isEmpty()) {
            throw new ResourceNotFoundException("No faculty found for the provided ids");
        }

        facultyRepository.deleteAll(faculty);
    }

}
