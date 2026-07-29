package com.backend.project.repository;

import com.backend.project.entity.WorkRequestApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkRequestApplicationRepository extends JpaRepository<WorkRequestApplication, Long> {
    List<WorkRequestApplication> findByWorkRequestId(Long workRequestId);

    List<WorkRequestApplication> findByApplicantIdStrAndApplicantRole(String applicantIdStr, String applicantRole);

    @Query("SELECT a FROM WorkRequestApplication a WHERE a.workRequestId = :workRequestId AND a.applicantIdStr = :applicantIdStr AND a.applicantRole = :applicantRole")
    Optional<WorkRequestApplication> findByWorkRequestIdAndApplicantIdStrAndApplicantRole(
            @Param("workRequestId") Long workRequestId,
            @Param("applicantIdStr") String applicantIdStr,
            @Param("applicantRole") String applicantRole);

    @Query("SELECT a FROM WorkRequestApplication a WHERE a.workRequestId IN :workRequestIds AND a.status = 'PENDING'")
    List<WorkRequestApplication> findPendingByWorkRequestIds(@Param("workRequestIds") List<Long> workRequestIds);
}
