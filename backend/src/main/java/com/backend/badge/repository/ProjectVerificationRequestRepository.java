package com.backend.badge.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.backend.badge.entity.ProjectVerificationRequest;

@Repository
public interface ProjectVerificationRequestRepository extends JpaRepository<ProjectVerificationRequest, Long> {

    List<ProjectVerificationRequest> findByProjectId(Long projectId);

    List<ProjectVerificationRequest> findByRequesterIdStr(String requesterIdStr);

    List<ProjectVerificationRequest> findByVerifierRoleAndVerifierIdStr(String verifierRole, String verifierIdStr);

    Optional<ProjectVerificationRequest> findByProjectIdAndRequesterIdStrAndVerifierRole(Long projectId, String requesterIdStr, String verifierRole);

    boolean existsByProjectIdAndRequesterIdStrAndVerifierRoleAndStatus(Long projectId, String requesterIdStr, String verifierRole, ProjectVerificationRequest.VerificationStatus status);
}
