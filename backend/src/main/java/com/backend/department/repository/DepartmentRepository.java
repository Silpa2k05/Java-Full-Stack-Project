package com.backend.department.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.backend.department.entity.Department;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {

    Optional<Department> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByDepartmentId(String departmentId);

    Optional<Department> findByDepartmentId(String departmentId);

    List<Department> findByDepartmentNameContainingIgnoreCase(String keyword);

    List<Department> findByStatus(Department.Status status);

}