package com.backend.department.service;

import java.util.List;

import com.backend.faculty.dto.FacultyResponse;
import com.backend.faculty.dto.FacultyUpdateRequest;

public interface DepartmentFacultyService {

    List<FacultyResponse> getDepartmentFaculty();

    FacultyResponse getDepartmentFacultyById(Long id);

    FacultyResponse updateDepartmentFaculty(Long id, FacultyUpdateRequest request);

    void deleteDepartmentFaculty(Long id);

    void deleteDepartmentFaculty(List<Long> ids);

}
