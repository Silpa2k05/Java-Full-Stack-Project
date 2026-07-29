package com.backend.research.repository;

import com.backend.research.entity.ResearchCollaborationRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResearchCollaborationRequestRepository extends JpaRepository<ResearchCollaborationRequest, Long> {
    List<ResearchCollaborationRequest> findByPaperId(Long paperId);
    List<ResearchCollaborationRequest> findByApplicantIdAndApplicantRole(String applicantId, String applicantRole);
}
