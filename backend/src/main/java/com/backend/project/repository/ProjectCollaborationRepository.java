package com.backend.project.repository;

import com.backend.project.entity.ProjectCollaboration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectCollaborationRepository extends JpaRepository<ProjectCollaboration, Long> {
    List<ProjectCollaboration> findByCreatedByUserIdAndCreatedByUserRole(String createdByUserId, String createdByUserRole);
}
