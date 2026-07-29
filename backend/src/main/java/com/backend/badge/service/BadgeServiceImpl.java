package com.backend.badge.service;

import com.backend.badge.entity.Badge;
import com.backend.badge.entity.UserBadge;
import com.backend.badge.repository.BadgeRepository;
import com.backend.badge.repository.UserBadgeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BadgeServiceImpl implements BadgeService {

    private final BadgeRepository badgeRepository;
    private final UserBadgeRepository userBadgeRepository;
    private final com.backend.badge.repository.ProjectVerificationRequestRepository verificationRequestRepository;

    @Override
    public List<Badge> getAllBadges() {
        return badgeRepository.findAll();
    }

    @Override
    public UserBadge awardBadge(Long userId, String userType, String badgeType, Long projectId, String issuedBy, String verificationProof) {
        Badge badge = badgeRepository.findByBadgeType(badgeType)
                .orElseThrow(() -> new RuntimeException("Badge type not found: " + badgeType));

        UserBadge userBadge = new UserBadge();
        userBadge.setUserId(userId);
        userBadge.setUserType(userType);
        userBadge.setBadge(badge);
        userBadge.setProjectId(projectId);
        userBadge.setIssuedBy(issuedBy);
        userBadge.setVerificationProof(verificationProof);

        return userBadgeRepository.save(userBadge);
    }

    @Override
    public List<UserBadge> getUserBadges(Long userId, String userType) {
        return userBadgeRepository.findByUserIdAndUserType(userId, userType);
    }

    @Override
    public List<UserBadge> getUserBadgesStr(String userIdStr) {
        return userBadgeRepository.findByUserIdStr(userIdStr);
    }

    @Override
    public UserBadge awardProjectBadge(String userIdStr, String userType, String issuedByRole, String issuedBy, Long projectId, String projectTitle, String verificationProof) {
        String normRole = issuedByRole != null ? issuedByRole.toUpperCase() : "FACULTY";

        // Prevent duplicate badge for same project and same issuing role
        if (projectId != null && userBadgeRepository.existsByUserIdStrAndProjectIdAndIssuedByRole(userIdStr, projectId, normRole)) {
            List<UserBadge> existing = userBadgeRepository.findByUserIdStrAndIssuedByRole(userIdStr, normRole);
            for (UserBadge b : existing) {
                if (projectId.equals(b.getProjectId())) return b;
            }
        }

        int weight = 1;
        if ("COLLEGE".equalsIgnoreCase(normRole) || "ADMIN".equalsIgnoreCase(normRole)) {
            weight = 5;
        } else if ("CLIENT".equalsIgnoreCase(normRole)) {
            weight = 4;
        } else if ("DEPARTMENT".equalsIgnoreCase(normRole)) {
            weight = 3;
        } else if ("FACULTY".equalsIgnoreCase(normRole)) {
            weight = 2;
        }

        int sequenceNum = userBadgeRepository.findByUserIdStrAndIssuedByRole(userIdStr, normRole).size() + 1;

        Badge badge = badgeRepository.findByBadgeType(normRole)
                .orElseGet(() -> badgeRepository.findByBadgeType(normRole + "_VERIFIED")
                .orElseGet(() -> {
                    List<Badge> all = badgeRepository.findAll();
                    return !all.isEmpty() ? all.get(0) : null;
                }));

        Long numericUserId = 1L;
        if (userIdStr != null && !userIdStr.isBlank()) {
            try {
                numericUserId = Long.parseLong(userIdStr);
            } catch (Exception e) {
                numericUserId = (long) Math.abs(userIdStr.hashCode());
            }
        }

        UserBadge userBadge = new UserBadge();
        userBadge.setUserId(numericUserId);
        userBadge.setUserIdStr(userIdStr);
        userBadge.setUserType(userType != null ? userType.toUpperCase() : "STUDENT");
        userBadge.setBadge(badge);
        userBadge.setBadgeType(normRole);
        userBadge.setProjectId(projectId);
        userBadge.setProjectTitle(projectTitle);
        userBadge.setIssuedBy(issuedBy != null ? issuedBy : "System Admin");
        userBadge.setIssuedByRole(normRole);
        userBadge.setSequenceNumber(sequenceNum);
        userBadge.setWeight(weight);
        userBadge.setVerificationProof(verificationProof != null ? verificationProof : "Verified Project Completion");

        return userBadgeRepository.save(userBadge);
    }

    @Override
    public com.backend.badge.entity.ProjectVerificationRequest requestVerification(Long projectId, String projectTitle, String requesterIdStr, String requesterRole, String verifierRole, String verifierIdStr) {
        String normVerifierRole = verifierRole != null ? verifierRole.toUpperCase() : "FACULTY";

        java.util.Optional<com.backend.badge.entity.ProjectVerificationRequest> existing = verificationRequestRepository.findByProjectIdAndRequesterIdStrAndVerifierRole(projectId, requesterIdStr, normVerifierRole);
        if (existing.isPresent()) {
            com.backend.badge.entity.ProjectVerificationRequest req = existing.get();
            req.setStatus(com.backend.badge.entity.ProjectVerificationRequest.VerificationStatus.PENDING);
            req.setRejectionReason(null);
            req.setRequestedAt(java.time.LocalDateTime.now());
            return verificationRequestRepository.save(req);
        }

        com.backend.badge.entity.ProjectVerificationRequest req = new com.backend.badge.entity.ProjectVerificationRequest();
        req.setProjectId(projectId);
        req.setProjectTitle(projectTitle != null ? projectTitle : "Project #" + projectId);
        req.setRequesterIdStr(requesterIdStr);
        req.setRequesterRole(requesterRole != null ? requesterRole.toUpperCase() : "STUDENT");
        req.setVerifierRole(normVerifierRole);
        req.setVerifierIdStr(verifierIdStr);
        req.setStatus(com.backend.badge.entity.ProjectVerificationRequest.VerificationStatus.PENDING);

        return verificationRequestRepository.save(req);
    }

    @Override
    public UserBadge approveVerification(Long requestId, String reviewerName) {
        com.backend.badge.entity.ProjectVerificationRequest req = verificationRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Verification request not found with ID: " + requestId));

        req.setStatus(com.backend.badge.entity.ProjectVerificationRequest.VerificationStatus.APPROVED);
        req.setReviewedAt(java.time.LocalDateTime.now());
        verificationRequestRepository.save(req);

        return awardProjectBadge(
                req.getRequesterIdStr(),
                req.getRequesterRole(),
                req.getVerifierRole(),
                reviewerName != null ? reviewerName : req.getVerifierRole() + " Verifier",
                req.getProjectId(),
                req.getProjectTitle(),
                "Verified Completion approved by " + req.getVerifierRole() + " (" + (reviewerName != null ? reviewerName : req.getVerifierIdStr()) + ")"
        );
    }

    @Override
    public com.backend.badge.entity.ProjectVerificationRequest rejectVerification(Long requestId, String rejectionReason) {
        com.backend.badge.entity.ProjectVerificationRequest req = verificationRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Verification request not found with ID: " + requestId));

        req.setStatus(com.backend.badge.entity.ProjectVerificationRequest.VerificationStatus.REJECTED);
        req.setRejectionReason(rejectionReason != null ? rejectionReason : "Verification declined by stakeholder.");
        req.setReviewedAt(java.time.LocalDateTime.now());

        return verificationRequestRepository.save(req);
    }

    @Override
    public List<com.backend.badge.entity.ProjectVerificationRequest> getVerificationRequestsForProject(Long projectId) {
        return verificationRequestRepository.findByProjectId(projectId);
    }
}
