package com.backend.admin.service.faculty;

import java.util.List;

import com.backend.faculty.dto.FacultyResponse;
import com.backend.faculty.dto.FacultyUpdateRequest;

public interface AdminFacultyService {

    List<FacultyResponse> getAllFaculty();

    FacultyResponse getFacultyById(Long id);

    FacultyResponse updateFaculty(Long id, FacultyUpdateRequest request);

    void deleteFaculty(Long id);

    void deleteFacultyMembers(List<Long> ids);

}
