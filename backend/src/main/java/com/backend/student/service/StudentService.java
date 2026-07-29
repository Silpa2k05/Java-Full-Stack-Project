package com.backend.student.service;


import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.backend.auth.security.CurrentUser;
import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;
import com.backend.exception.ResourceNotFoundException;
import com.backend.student.dto.StudentChangePasswordRequest;
import com.backend.student.dto.StudentProfileUpdateRequest;
import com.backend.student.dto.StudentRequest;
import com.backend.student.dto.StudentResponse;
import com.backend.student.entity.Student;
import com.backend.student.repository.StudentRepository;



@Service
@Transactional
public class StudentService {


    private final StudentRepository studentRepository;

    private final DepartmentRepository departmentRepository;

    private final PasswordEncoder passwordEncoder;



    public StudentService(
            StudentRepository studentRepository,
            DepartmentRepository departmentRepository,
            PasswordEncoder passwordEncoder
    ){

        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;

    }





    private Department resolveDepartment(String departmentId) {
        if (departmentId != null && !departmentId.isBlank()) {
            return departmentRepository
                    .findByDepartmentId(departmentId)
                    .orElseGet(() -> departmentRepository.findAll()
                            .stream()
                            .findFirst()
                            .orElseThrow(() -> new RuntimeException("Department not found")));
        }

        return departmentRepository.findAll()
                .stream()
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Department not found"));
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

    public StudentResponse createStudent(
            StudentRequest request
    ){


        if(studentRepository.existsByStudentId(
                request.getStudentId()
        )){

            throw new RuntimeException(
                "Student ID already exists"
            );

        }



        if(studentRepository.existsByEmail(
                request.getEmail()
        )){

            throw new RuntimeException(
                "Email already registered"
            );

        }





        Department department = resolveDepartment(request.getDepartmentId());





        Student student = new Student();



        student.setStudentId(
            request.getStudentId()
        );


        student.setName(
            request.getName()
        );


        student.setEmail(
            request.getEmail()
        );


        student.setMobileNumber(
            request.getMobileNumber()
        );


        student.setDepartment(
            department
        );


        student.setPassingYear(
            request.getPassingYear()
        );


        student.setAbout(
            request.getAbout()
        );



        student.setPassword(
            passwordEncoder.encode(
                request.getPassword()
            )
        );



Student saved =
        studentRepository.save(student);



StudentResponse response =
        new StudentResponse();


response.setId(
        saved.getId()
);


response.setStudentId(
        saved.getStudentId()
);


response.setName(
        saved.getName()
);


response.setEmail(
        saved.getEmail()
);


response.setMobileNumber(
        saved.getMobileNumber()
);


response.setDepartment(
        saved.getDepartment()
        .getDepartmentName()
);


response.setPassingYear(
        saved.getPassingYear()
);


response.setAbout(
        saved.getAbout()
);


response.setStatus(
        saved.getStatus()
        .name()
);



return mapToResponse(saved);

    }

    public StudentResponse getMyProfile() {
        String studentId = CurrentUser.getUsername();

        Student student = studentRepository.findByStudentId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        return mapToResponse(student);
    }

    public StudentResponse updateMyProfile(StudentProfileUpdateRequest request) {
        String studentId = CurrentUser.getUsername();

        Student student = studentRepository.findByStudentId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        if (request.getEmail() != null && !request.getEmail().equals(student.getEmail())) {
            if (studentRepository.existsByEmail(request.getEmail())) {
                throw new RuntimeException("Email already registered");
            }
            student.setEmail(request.getEmail());
        }

        if (request.getName() != null) {
            student.setName(request.getName());
        }

        if (request.getMobileNumber() != null) {
            student.setMobileNumber(request.getMobileNumber());
        }

        if (request.getAbout() != null) {
            student.setAbout(request.getAbout());
        }

        if (request.getDepartmentId() != null && !request.getDepartmentId().isBlank()) {
            student.setDepartment(resolveDepartment(request.getDepartmentId()));
        }

        Student saved = studentRepository.save(student);
        return mapToResponse(saved);
    }

    public void changePassword(StudentChangePasswordRequest request) {
        String studentId = CurrentUser.getUsername();

        Student student = studentRepository.findByStudentId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        if (!passwordEncoder.matches(request.getOldPassword(), student.getPassword())) {
            throw new RuntimeException("Invalid current password.");
        }

        student.setPassword(passwordEncoder.encode(request.getNewPassword()));
        studentRepository.save(student);
    }

    public StudentResponse getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        return mapToResponse(student);
    }

}