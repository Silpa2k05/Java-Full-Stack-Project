package com.backend.badge.repository;

import com.backend.badge.entity.UserBadge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserBadgeRepository extends JpaRepository<UserBadge, Long> {
    List<UserBadge> findByUserIdAndUserType(Long userId, String userType);
    List<UserBadge> findByUserIdStr(String userIdStr);
    List<UserBadge> findByUserIdStrAndUserType(String userIdStr, String userType);
    List<UserBadge> findByUserIdStrAndIssuedByRole(String userIdStr, String issuedByRole);
    boolean existsByUserIdStrAndProjectIdAndIssuedByRole(String userIdStr, Long projectId, String issuedByRole);
}
