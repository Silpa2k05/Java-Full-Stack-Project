package com.backend.project.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.backend.project.entity.Project;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByTitleContainingIgnoreCase(String keyword);

    List<Project> findByCategoryContainingIgnoreCase(String category);

    List<Project> findByTitleContainingIgnoreCaseOrCategoryContainingIgnoreCase(String title, String category);
}
