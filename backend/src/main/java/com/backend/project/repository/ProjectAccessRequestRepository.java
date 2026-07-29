package com.backend.project.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.backend.project.entity.ProjectAccessRequest;

@Repository
public interface ProjectAccessRequestRepository extends JpaRepository<ProjectAccessRequest, Long> {
    @Query("SELECT r FROM ProjectAccessRequest r WHERE r.project.id = :projectId")
    List<ProjectAccessRequest> findByProjectId(@Param("projectId") Long projectId);

    List<ProjectAccessRequest> findByRequesterIdAndRequesterRole(Long requesterId, String requesterRole);

    @Query("SELECT r FROM ProjectAccessRequest r WHERE r.requesterIdStr = :requesterIdStr AND r.requesterRole = :requesterRole")
    List<ProjectAccessRequest> findByRequesterIdStrAndRequesterRole(@Param("requesterIdStr") String requesterIdStr, @Param("requesterRole") String requesterRole);

    @Query("SELECT r FROM ProjectAccessRequest r WHERE r.project.id = :projectId AND r.requesterId = :requesterId AND r.requesterRole = :requesterRole AND r.status = :status")
    Optional<ProjectAccessRequest> findByProjectIdAndRequesterIdAndRequesterRoleAndStatus(
            @Param("projectId") Long projectId,
            @Param("requesterId") Long requesterId,
            @Param("requesterRole") String requesterRole,
            @Param("status") ProjectAccessRequest.AccessStatus status);

    @Query("SELECT r FROM ProjectAccessRequest r WHERE r.project.id = :projectId AND (r.requesterIdStr = :requesterIdStr OR CAST(r.requesterId AS string) = :requesterIdStr) AND r.requesterRole = :requesterRole AND r.status = :status")
    Optional<ProjectAccessRequest> findByProjectIdAndRequesterIdStrAndRequesterRoleAndStatus(
            @Param("projectId") Long projectId,
            @Param("requesterIdStr") String requesterIdStr,
            @Param("requesterRole") String requesterRole,
            @Param("status") ProjectAccessRequest.AccessStatus status);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    @Query("DELETE FROM ProjectAccessRequest r WHERE r.project.id = :projectId")
    void deleteByProjectId(@Param("projectId") Long projectId);
}
