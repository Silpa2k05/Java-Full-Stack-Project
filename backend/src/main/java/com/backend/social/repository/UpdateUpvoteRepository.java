package com.backend.social.repository;

import com.backend.social.entity.UpdateUpvote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UpdateUpvoteRepository extends JpaRepository<UpdateUpvote, Long> {
    Optional<UpdateUpvote> findByPostIdAndUserIdStrAndUserRole(Long postId, String userIdStr, String userRole);
    long countByPostId(Long postId);
}
