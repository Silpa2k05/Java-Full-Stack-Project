package com.backend.research.repository;

import com.backend.research.entity.ResearchContributorTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResearchContributorTagRepository extends JpaRepository<ResearchContributorTag, Long> {
    List<ResearchContributorTag> findByResearchPaperId(Long paperId);
    List<ResearchContributorTag> findByContributorIdStrAndContributorRole(String contributorIdStr, String contributorRole);
    Optional<ResearchContributorTag> findByResearchPaperIdAndContributorIdStrAndContributorRole(Long paperId, String contributorIdStr, String contributorRole);
}
