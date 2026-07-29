package com.backend.research.repository;

import com.backend.research.entity.ResearchPaper;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResearchPaperRepository extends JpaRepository<ResearchPaper, Long> {
    List<ResearchPaper> findByFacultyId(Long facultyId);
    List<ResearchPaper> findByStudentId(Long studentId);
}
