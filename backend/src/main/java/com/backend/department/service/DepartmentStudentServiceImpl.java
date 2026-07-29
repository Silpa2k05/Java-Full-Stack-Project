package com.backend.department.service;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.auth.security.CurrentUser;
import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;
import com.backend.exception.ResourceNotFoundException;
import com.backend.student.dto.StudentResponse;
import com.backend.student.dto.StudentUpdateRequest;
import com.backend.student.entity.Student;
import com.backend.student.repository.StudentRepository;

@Service
@Transactional
public class DepartmentStudentServiceImpl implements DepartmentStudentService {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;

    public DepartmentStudentServiceImpl(
            StudentRepository studentRepository,
            DepartmentRepository departmentRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
    }

    private Department getCurrentDepartment() {
        String departmentId = CurrentUser.getUsername();
        return departmentRepository.findByDepartmentId(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
    }

    private StudentResponse mapToResponse(Student saved) {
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

    @Override
    @Transactional(readOnly = true)
    public List<StudentResponse> getDepartmentStudents() {
        Department department = getCurrentDepartment();
        return studentRepository.findByDepartment(department)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public StudentResponse getDepartmentStudentById(Long id) {
        Department department = getCurrentDepartment();
        Student student = studentRepository.findByIdAndDepartment(id, department)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        return mapToResponse(student);
    }

    @Override
    public StudentResponse updateDepartmentStudent(Long id, StudentUpdateRequest request) {
        Department department = getCurrentDepartment();
        Student student = studentRepository.findByIdAndDepartment(id, department)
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
        if (request.getPassingYear() != null) {
            student.setPassingYear(request.getPassingYear());
        }
        if (request.getAbout() != null) {
            student.setAbout(request.getAbout());
        }
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            student.setStatus(Student.Status.valueOf(request.getStatus().toUpperCase()));
        }

        Student updated = studentRepository.save(student);
        return mapToResponse(updated);
    }

    @Override
    public void deleteDepartmentStudent(Long id) {
        Department department = getCurrentDepartment();
        Student student = studentRepository.findByIdAndDepartment(id, department)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        studentRepository.delete(student);
    }

    @Override
    public void deleteDepartmentStudents(List<Long> ids) {
        Department department = getCurrentDepartment();
        List<Student> students = studentRepository.findAllById(ids);
        if (students.isEmpty()) {
            throw new ResourceNotFoundException("No students found for the provided ids");
        }
        boolean invalid = students.stream()
                .anyMatch(item -> !Objects.equals(item.getDepartment().getId(), department.getId()));
        if (invalid) {
            throw new ResourceNotFoundException("One or more selected student records do not belong to this department.");
        }
        studentRepository.deleteAll(students);
    }
}