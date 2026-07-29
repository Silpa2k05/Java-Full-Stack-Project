package com.backend.project.repository;

import com.backend.project.entity.ProjectContribution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectContributionRepository extends JpaRepository<ProjectContribution, Long> {
    List<ProjectContribution> findByContributorIdStrAndContributorRole(String contributorIdStr, String contributorRole);
}
