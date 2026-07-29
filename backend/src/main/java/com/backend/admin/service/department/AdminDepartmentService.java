package com.backend.admin.service.department;

import java.util.List;

import com.backend.department.dto.DepartmentResponse;
import com.backend.department.dto.DepartmentUpdateRequest;

public interface AdminDepartmentService {

    List<DepartmentResponse> getAllDepartments();

    DepartmentResponse getDepartmentById(Long id);

    DepartmentResponse updateDepartment(
            Long id,
            DepartmentUpdateRequest request
    );

    DepartmentResponse activateDepartment(Long id);

    DepartmentResponse deactivateDepartment(Long id);

    void deleteDepartment(Long id);

    void deleteDepartments(List<Long> ids);

}