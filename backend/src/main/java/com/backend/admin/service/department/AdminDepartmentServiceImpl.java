package com.backend.admin.service.department;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.department.dto.DepartmentResponse;
import com.backend.department.dto.DepartmentUpdateRequest;
import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;

@Service
@Transactional
public class AdminDepartmentServiceImpl implements AdminDepartmentService {

    private final DepartmentRepository departmentRepository;

    public AdminDepartmentServiceImpl(
            DepartmentRepository departmentRepository) {

        this.departmentRepository = departmentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {

        return departmentRepository.findAll()
                .stream()
                .map(DepartmentResponse::fromEntity)
                .collect(Collectors.toList());

    }

    @Override
    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Long id) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

        return DepartmentResponse.fromEntity(department);

    }

    @Override
    public DepartmentResponse updateDepartment(
            Long id,
            DepartmentUpdateRequest request) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

        if (request.getDepartmentName() != null &&
                !request.getDepartmentName().isBlank()) {

            department.setDepartmentName(request.getDepartmentName());

        }

        if (request.getEmail() != null &&
                !request.getEmail().isBlank()) {

            department.setEmail(request.getEmail());

        }

        if (request.getMobileNumber() != null &&
                !request.getMobileNumber().isBlank()) {

            department.setMobileNumber(request.getMobileNumber());

        }

        departmentRepository.save(department);

        return DepartmentResponse.fromEntity(department);

    }

    @Override
    public DepartmentResponse activateDepartment(Long id) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

        department.setStatus(Department.Status.ACTIVE);

        departmentRepository.save(department);

        return DepartmentResponse.fromEntity(department);

    }

    @Override
    public DepartmentResponse deactivateDepartment(Long id) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

        department.setStatus(Department.Status.INACTIVE);

        departmentRepository.save(department);

        return DepartmentResponse.fromEntity(department);

    }

    @Override
    public void deleteDepartment(Long id) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

        departmentRepository.delete(department);

    }

    @Override
    public void deleteDepartments(List<Long> ids) {

        List<Department> departments = departmentRepository.findAllById(ids);

        if (departments.isEmpty()) {
            throw new RuntimeException("No departments found for the provided ids");
        }

        departmentRepository.deleteAll(departments);

    }

}