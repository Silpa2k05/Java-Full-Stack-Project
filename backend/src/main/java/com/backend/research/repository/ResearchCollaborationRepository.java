package com.backend.research.repository;

import com.backend.research.entity.ResearchCollaboration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResearchCollaborationRepository extends JpaRepository<ResearchCollaboration, Long> {
    List<ResearchCollaboration> findByCreatorIdStrAndCreatorRole(String creatorIdStr, String creatorRole);
}
