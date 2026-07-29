package com.backend.admin.service.student;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;
import com.backend.exception.ResourceNotFoundException;
import com.backend.student.dto.StudentResponse;
import com.backend.student.dto.StudentUpdateRequest;
import com.backend.student.entity.Student;
import com.backend.student.repository.StudentRepository;

@Service
@Transactional
public class AdminStudentServiceImpl implements AdminStudentService {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;

    public AdminStudentServiceImpl(
            StudentRepository studentRepository,
            DepartmentRepository departmentRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public StudentResponse getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        return toResponse(student);
    }

    @Override
    public StudentResponse updateStudent(Long id, StudentUpdateRequest request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        if (request.getName() != null && !request.getName().isBlank()) {
            student.setName(request.getName());
        }

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            student.setEmail(request.getEmail());
        }

        if (request.getMobileNumber() != null && !request.getMobileNumber().isBlank()) {
            student.setMobileNumber(request.getMobileNumber());
        }

        if (request.getDepartmentId() != null && !request.getDepartmentId().isBlank()) {
            Department department = departmentRepository.findByDepartmentId(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            student.setDepartment(department);
        }

        if (request.getPassingYear() != null) {
            student.setPassingYear(request.getPassingYear());
        }

        if (request.getAbout() != null) {
            student.setAbout(request.getAbout());
        }

        if (request.getStatus() != null) {
            student.setStatus(Student.Status.valueOf(request.getStatus().toUpperCase()));
        }

        Student saved = studentRepository.save(student);

        return toResponse(saved);
    }

    @Override
    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        studentRepository.delete(student);
    }

    @Override
    public void deleteStudents(List<Long> ids) {
        List<Student> students = studentRepository.findAllById(ids);

        if (students.isEmpty()) {
            throw new ResourceNotFoundException("No students found for the provided ids");
        }

        studentRepository.deleteAll(students);
    }

    private StudentResponse toResponse(Student saved) {
        StudentResponse response = new StudentResponse();
        response.setId(saved.getId());
        response.setStudentId(saved.getStudentId());
        response.setName(saved.getName());
        response.setEmail(saved.getEmail());
        response.setMobileNumber(saved.getMobileNumber());
        response.setDepartment(saved.getDepartment() != null ? saved.getDepartment().getDepartmentName() : null);
        response.setPassingYear(saved.getPassingYear());
        response.setAbout(saved.getAbout());
        response.setStatus(saved.getStatus() != null ? saved.getStatus().name() : null);
        return response;
    }
}
