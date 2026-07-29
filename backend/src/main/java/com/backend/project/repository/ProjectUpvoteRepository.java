package com.backend.project.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.backend.project.entity.ProjectUpvote;

@Repository
public interface ProjectUpvoteRepository extends JpaRepository<ProjectUpvote, Long> {
    Optional<ProjectUpvote> findByProjectIdAndUserIdStrAndUserRole(Long projectId, String userIdStr, String userRole);
    boolean existsByProjectIdAndUserIdStrAndUserRole(Long projectId, String userIdStr, String userRole);
    void deleteByProjectIdAndUserIdStrAndUserRole(Long projectId, String userIdStr, String userRole);
    long countByProjectId(Long projectId);
}
