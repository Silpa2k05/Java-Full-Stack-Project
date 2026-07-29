package com.backend.badge.service;

import com.backend.badge.entity.Badge;
import com.backend.badge.entity.ProjectVerificationRequest;
import com.backend.badge.entity.UserBadge;
import java.util.List;

public interface BadgeService {
    List<Badge> getAllBadges();
    UserBadge awardBadge(Long userId, String userType, String badgeType, Long projectId, String issuedBy, String verificationProof);
    List<UserBadge> getUserBadges(Long userId, String userType);
    List<UserBadge> getUserBadgesStr(String userIdStr);
    UserBadge awardProjectBadge(String userIdStr, String userType, String issuedByRole, String issuedBy, Long projectId, String projectTitle, String verificationProof);
    ProjectVerificationRequest requestVerification(Long projectId, String projectTitle, String requesterIdStr, String requesterRole, String verifierRole, String verifierIdStr);
    UserBadge approveVerification(Long requestId, String reviewerName);
    ProjectVerificationRequest rejectVerification(Long requestId, String rejectionReason);
    List<ProjectVerificationRequest> getVerificationRequestsForProject(Long projectId);
}
