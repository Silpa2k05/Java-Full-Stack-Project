package com.backend.research.repository;

import com.backend.research.entity.ResearchAccessRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResearchAccessRequestRepository extends JpaRepository<ResearchAccessRequest, Long> {
    List<ResearchAccessRequest> findByResearchPaperId(Long paperId);
    List<ResearchAccessRequest> findByRequesterIdStrAndRequesterRole(String requesterIdStr, String requesterRole);
    Optional<ResearchAccessRequest> findByResearchPaperIdAndRequesterIdStrAndRequesterRoleAndStatus(Long paperId, String requesterIdStr, String requesterRole, ResearchAccessRequest.AccessStatus status);
}
