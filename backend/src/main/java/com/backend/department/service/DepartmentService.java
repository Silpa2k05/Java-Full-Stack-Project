package com.backend.department.service;

import java.util.List;

import com.backend.department.dto.ChangePasswordRequest;
import com.backend.department.dto.DepartmentProfileResponse;
import com.backend.department.dto.DepartmentProfileUpdateRequest;
import com.backend.department.dto.DepartmentRegisterRequest;
import com.backend.department.dto.DepartmentResponse;

public interface DepartmentService {

    String register(DepartmentRegisterRequest request);

    DepartmentProfileResponse getMyProfile();

    DepartmentProfileResponse updateMyProfile(
            DepartmentProfileUpdateRequest request);

    void changePassword(ChangePasswordRequest request);

    List<DepartmentResponse> getAllDepartments();

}