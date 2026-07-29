package com.backend.project.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.backend.project.entity.ProjectWorkRequest;

@Repository
public interface ProjectWorkRequestRepository extends JpaRepository<ProjectWorkRequest, Long> {

    List<ProjectWorkRequest> findByTitleContainingIgnoreCaseOrRequiredSkillsContainingIgnoreCaseOrCategoryContainingIgnoreCase(
            String title, String skills, String category);

    List<ProjectWorkRequest> findByCreatedByUserId(String createdByUserId);
}
