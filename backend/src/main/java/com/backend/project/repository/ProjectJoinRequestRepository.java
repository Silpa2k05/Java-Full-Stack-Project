package com.backend.project.repository;

import com.backend.project.entity.ProjectJoinRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectJoinRequestRepository extends JpaRepository<ProjectJoinRequest, Long> {
    @Query("SELECT r FROM ProjectJoinRequest r WHERE r.project.id = :projectId")
    List<ProjectJoinRequest> findByProjectId(@Param("projectId") Long projectId);

    List<ProjectJoinRequest> findByApplicantIdAndApplicantRole(Long applicantId, String applicantRole);

    @Query("SELECT r FROM ProjectJoinRequest r WHERE r.project.id = :projectId AND r.status = :status")
    List<ProjectJoinRequest> findByProjectIdAndStatus(@Param("projectId") Long projectId, @Param("status") ProjectJoinRequest.RequestStatus status);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    @Query("DELETE FROM ProjectJoinRequest r WHERE r.project.id = :projectId")
    void deleteByProjectId(@Param("projectId") Long projectId);
}
