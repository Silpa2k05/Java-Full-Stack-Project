package com.backend.faculty.entity;


import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.backend.department.entity.Department;

@Entity
@Table(name="faculty")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Faculty {


    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;



    @Column(
        name="faculty_id",
        unique=true,
        nullable=false
    )
    private String facultyId;



    @Column(nullable=false)
    private String name;



    @Column(
        unique=true,
        nullable=false
    )
    private String email;



    @Column(name="mobile_number")
    private String mobileNumber;



    @Column(nullable=false)
    private String password;



    @JsonIgnoreProperties({"faculties"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name="department_id",
        nullable=false
    )
    private Department department;



    @Column(nullable=false)
    @Enumerated(EnumType.STRING)
    private Status status = Status.ACTIVE;



    private String designation;

    @Column(name = "research_interests", columnDefinition = "TEXT")
    private String researchInterests;

    @Column(name = "profile_visibility")
    private String profileVisibility = "PUBLIC";

    @Column(name = "about_markdown", columnDefinition = "LONGTEXT")
    private String aboutMarkdown;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Column(name = "github_url")
    private String githubUrl;

    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @Column(name = "portfolio_url")
    private String portfolioUrl;

    @Column(name="created_at")
    private LocalDateTime createdAt;



    @Column(name="updated_at")
    private LocalDateTime updatedAt;




    @PrePersist
    public void beforeInsert(){

        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

    }



    @PreUpdate
    public void beforeUpdate(){

        updatedAt = LocalDateTime.now();

    }



    public enum Status{

        ACTIVE,

        INACTIVE

    }

}