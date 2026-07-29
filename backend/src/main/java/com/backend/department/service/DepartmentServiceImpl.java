package com.backend.department.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.backend.auth.security.CurrentUser;
import com.backend.department.dto.ChangePasswordRequest;
import com.backend.department.dto.DepartmentProfileResponse;
import com.backend.department.dto.DepartmentProfileUpdateRequest;
import com.backend.department.dto.DepartmentRegisterRequest;
import com.backend.department.dto.DepartmentResponse;
import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;
import com.backend.exception.ResourceNotFoundException;

@Service
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository repository;
    private final PasswordEncoder encoder;

    public DepartmentServiceImpl(
            DepartmentRepository repository,
            PasswordEncoder encoder) {

        this.repository = repository;
        this.encoder = encoder;
    }

    @Override
    public String register(DepartmentRegisterRequest request) {

        if (repository.existsByDepartmentId(request.getDepartmentId())) {
            return "Department ID already exists";
        }

        if (repository.existsByEmail(request.getEmail())) {
            return "Email already registered";
        }

        Department department = new Department();

        department.setDepartmentId(request.getDepartmentId());
        department.setDepartmentName(request.getDepartmentName());
        department.setEmail(request.getEmail());
        department.setMobileNumber(request.getMobileNumber());
        department.setPassword(
                encoder.encode(request.getPassword()));

        repository.save(department);

        return "Department registered successfully";
    }

    @Override
    public DepartmentProfileResponse getMyProfile() {

        String departmentId = CurrentUser.getUsername();

        Department department = repository
                .findByDepartmentId(departmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Department not found"));

        return DepartmentProfileResponse.fromEntity(department);
    }

    @Override
    public DepartmentProfileResponse updateMyProfile(
            DepartmentProfileUpdateRequest request) {

        String departmentId = CurrentUser.getUsername();

        Department department = repository
                .findByDepartmentId(departmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Department not found"));

        if (request.getDepartmentName() != null
                && !request.getDepartmentName().trim().isEmpty()) {

            department.setDepartmentName(
                    request.getDepartmentName().trim());
        }

        if (request.getMobileNumber() != null
                && !request.getMobileNumber().trim().isEmpty()) {

            department.setMobileNumber(
                    request.getMobileNumber().trim());
        }

        repository.save(department);

        return DepartmentProfileResponse.fromEntity(department);
    }

    @Override
    public void changePassword(
            ChangePasswordRequest request) {

        String departmentId = CurrentUser.getUsername();

        Department department = repository
                .findByDepartmentId(departmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Department not found"));

        if (!encoder.matches(
                request.getOldPassword(),
                department.getPassword())) {

            throw new RuntimeException("Old password is incorrect.");
        }

        department.setPassword(
                encoder.encode(request.getNewPassword()));

        repository.save(department);
    }

    @Override
    public List<DepartmentResponse> getAllDepartments() {
        return repository.findAll().stream()
                .map(DepartmentResponse::fromEntity)
                .collect(Collectors.toList());
    }

}