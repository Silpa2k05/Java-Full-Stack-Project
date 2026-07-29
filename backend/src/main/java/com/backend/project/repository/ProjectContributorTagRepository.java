package com.backend.project.repository;

import com.backend.project.entity.ProjectContributorTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectContributorTagRepository extends JpaRepository<ProjectContributorTag, Long> {
    List<ProjectContributorTag> findByProjectId(Long projectId);
    List<ProjectContributorTag> findByContributorIdStrAndContributorRole(String contributorIdStr, String contributorRole);
    Optional<ProjectContributorTag> findByProjectIdAndContributorIdStrAndContributorRole(Long projectId, String contributorIdStr, String contributorRole);
}
