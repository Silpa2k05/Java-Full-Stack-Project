package com.backend.faculty.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.backend.department.entity.Department;
import com.backend.faculty.entity.Faculty;

@Repository
public interface FacultyRepository extends JpaRepository<Faculty, Long> {

    Optional<Faculty> findByFacultyId(String facultyId);

    Optional<Faculty> findByEmail(String email);

    boolean existsByFacultyId(String facultyId);

    boolean existsByEmail(String email);

    List<Faculty> findByDepartment(Department department);

    Optional<Faculty> findByIdAndDepartment(
            Long id,
            Department department
    );

    List<Faculty> findByDepartmentAndStatus(
            Department department,
            Faculty.Status status
    );

}