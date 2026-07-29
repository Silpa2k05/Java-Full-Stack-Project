package com.backend.research.repository;

import com.backend.research.entity.ResearchUpvote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ResearchUpvoteRepository extends JpaRepository<ResearchUpvote, Long> {
    Optional<ResearchUpvote> findByPaperIdAndUserIdStrAndUserRole(Long paperId, String userIdStr, String userRole);
    long countByPaperId(Long paperId);
}
