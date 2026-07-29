package com.backend.department.service;

import java.util.List;

import com.backend.student.dto.StudentResponse;
import com.backend.student.dto.StudentUpdateRequest;

public interface DepartmentStudentService {

    List<StudentResponse> getDepartmentStudents();

    StudentResponse getDepartmentStudentById(Long id);

    StudentResponse updateDepartmentStudent(Long id, StudentUpdateRequest request);

    void deleteDepartmentStudent(Long id);

    void deleteDepartmentStudents(List<Long> ids);

}
