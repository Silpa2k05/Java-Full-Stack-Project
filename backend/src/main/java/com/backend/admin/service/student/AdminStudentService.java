package com.backend.admin.service.student;

import java.util.List;

import com.backend.student.dto.StudentResponse;
import com.backend.student.dto.StudentUpdateRequest;

public interface AdminStudentService {

    List<StudentResponse> getAllStudents();

    StudentResponse getStudentById(Long id);

    StudentResponse updateStudent(Long id, StudentUpdateRequest request);

    void deleteStudent(Long id);

    void deleteStudents(List<Long> ids);

}
