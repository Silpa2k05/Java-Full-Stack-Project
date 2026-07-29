-- ========================================================
-- STUDENT INNOVATION & COLLABORATION PLATFORM DDL SCHEMA
-- ========================================================

-- 1. DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    department_id VARCHAR(100) NOT NULL UNIQUE,
    department_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    mobile_number VARCHAR(50),
    password VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    description TEXT,
    code VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. FACULTY TABLE
CREATE TABLE IF NOT EXISTS faculty (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    faculty_id VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    mobile_number VARCHAR(50),
    password VARCHAR(255) NOT NULL,
    designation VARCHAR(100),
    research_interests TEXT,
    profile_visibility VARCHAR(30) DEFAULT 'PUBLIC',
    department_id BIGINT NOT NULL,
    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_faculty_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT
);

-- 3. STUDENTS TABLE
CREATE TABLE IF NOT EXISTS students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    mobile_number VARCHAR(50),
    password VARCHAR(255) NOT NULL,
    about TEXT,
    skills TEXT,
    github_url VARCHAR(255),
    linkedin_url VARCHAR(255),
    portfolio_url VARCHAR(255),
    passing_year INT,
    is_alumni BOOLEAN DEFAULT FALSE,
    profile_visibility VARCHAR(30) DEFAULT 'PUBLIC',
    department_id VARCHAR(100) NOT NULL,
    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_student_department FOREIGN KEY (department_id) REFERENCES departments(department_id) ON DELETE RESTRICT
);

-- 4. CLIENT TYPES TABLE
CREATE TABLE IF NOT EXISTS client_types (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    type_name VARCHAR(50) NOT NULL UNIQUE,
    badge_color VARCHAR(30) DEFAULT '#DC2626',
    status VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 5. CLIENTS TABLE
CREATE TABLE IF NOT EXISTS clients (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    client_id VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    mobile_number VARCHAR(50),
    password VARCHAR(255) NOT NULL,
    company_name VARCHAR(255),
    client_type_id BIGINT,
    website VARCHAR(255),
    about TEXT,
    is_verified BOOLEAN DEFAULT TRUE,
    status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_client_client_type FOREIGN KEY (client_type_id) REFERENCES client_types(id) ON DELETE SET NULL
);

-- 6. PROJECT REQUESTS TABLE (Work / Teammate / Skill Requests)
CREATE TABLE IF NOT EXISTS project_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    collaboration_type VARCHAR(100),
    required_skills TEXT,
    is_private BOOLEAN DEFAULT FALSE,
    is_paid BOOLEAN DEFAULT FALSE,
    stipend_amount VARCHAR(100),
    created_by VARCHAR(255) NOT NULL,
    created_by_user_id VARCHAR(100),
    created_by_user_role VARCHAR(50),
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_date DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 6B. COMPLETED PROJECTS SHOWCASE TABLE
CREATE TABLE IF NOT EXISTS projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    created_by VARCHAR(255) NOT NULL,
    created_by_user_id VARCHAR(100),
    created_by_user_role VARCHAR(50),
    collaboration_type VARCHAR(100),
    is_private BOOLEAN DEFAULT FALSE,
    is_paid BOOLEAN DEFAULT FALSE,
    stipend_amount VARCHAR(100),
    repository_link VARCHAR(500),
    archived_code_zip_path VARCHAR(500),
    project_document_path VARCHAR(500),
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_date DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 7. PROJECT MEMBERS TABLE
CREATE TABLE IF NOT EXISTS project_members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT,
    student_id BIGINT,
    role VARCHAR(100),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pm_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    CONSTRAINT fk_pm_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 8. PROJECT JOIN REQUESTS TABLE
CREATE TABLE IF NOT EXISTS project_join_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    applicant_id BIGINT NOT NULL,
    applicant_role VARCHAR(50) NOT NULL,
    proposed_role VARCHAR(100) NOT NULL,
    cover_note TEXT,
    status VARCHAR(30) DEFAULT 'PENDING',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    CONSTRAINT fk_pjr_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 9. PROJECT ACCESS REQUESTS TABLE
CREATE TABLE IF NOT EXISTS project_access_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    requester_id BIGINT,
    requester_id_str VARCHAR(100),
    requester_role VARCHAR(50) NOT NULL,
    reason TEXT,
    status VARCHAR(30) DEFAULT 'PENDING',
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP NULL,
    CONSTRAINT fk_par_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 9B. WORK REQUEST TEAMMATE APPLICATIONS TABLE
CREATE TABLE IF NOT EXISTS work_request_applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    work_request_id BIGINT NOT NULL,
    applicant_id_str VARCHAR(100) NOT NULL,
    applicant_role VARCHAR(50) NOT NULL,
    applicant_name VARCHAR(255),
    proposed_role VARCHAR(100) NOT NULL,
    cover_note TEXT,
    status VARCHAR(30) DEFAULT 'PENDING',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL
);

-- 10. PROJECT LIKES TABLE
CREATE TABLE IF NOT EXISTS project_likes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    user_id VARCHAR(100) NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_project_user_like UNIQUE (project_id, user_id, user_role)
);

-- 12. BADGES TABLE
CREATE TABLE IF NOT EXISTS badges (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    badge_type VARCHAR(50) NOT NULL,
    icon_url VARCHAR(255),
    description VARCHAR(255),
    badge_color VARCHAR(30) DEFAULT '#DC2626'
);

-- 13. USER BADGES TABLE
CREATE TABLE IF NOT EXISTS user_badges (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    user_type VARCHAR(50) NOT NULL,
    badge_id BIGINT NOT NULL,
    project_id BIGINT,
    issued_by VARCHAR(100) NOT NULL,
    verification_proof VARCHAR(500),
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ub_badge FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE
);

-- 14. USER FOLLOWS TABLE
CREATE TABLE IF NOT EXISTS user_follows (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    follower_id BIGINT NOT NULL,
    follower_type VARCHAR(50) NOT NULL,
    following_id BIGINT NOT NULL,
    following_type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 15. POSTS TABLE
CREATE TABLE IF NOT EXISTS posts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    author_id BIGINT NOT NULL,
    author_role VARCHAR(50) NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    post_type VARCHAR(50) DEFAULT 'STATUS',
    mood_emoji VARCHAR(10),
    likes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 16. POST LIKES TABLE
CREATE TABLE IF NOT EXISTS post_likes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pl_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- 17. POST COMMENTS TABLE
CREATE TABLE IF NOT EXISTS post_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pc_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- 18. RESEARCH PAPERS TABLE
CREATE TABLE IF NOT EXISTS research_papers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    journal VARCHAR(255),
    abstract_text TEXT,
    paper_url VARCHAR(500),
    author_id VARCHAR(100),
    author_role VARCHAR(50),
    author_name VARCHAR(100),
    department_id VARCHAR(100),
    upvotes_count INT DEFAULT 0,
    faculty_id BIGINT,
    student_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 19. RESEARCH PAPER LIKES TABLE
CREATE TABLE IF NOT EXISTS research_paper_likes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    paper_id BIGINT NOT NULL,
    user_id VARCHAR(100) NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_paper_user_like UNIQUE (paper_id, user_id, user_role),
    CONSTRAINT fk_rpl_paper FOREIGN KEY (paper_id) REFERENCES research_papers(id) ON DELETE CASCADE
);

-- 20. RESEARCH COLLABORATION REQUESTS TABLE
CREATE TABLE IF NOT EXISTS research_collaboration_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    paper_id BIGINT NOT NULL,
    applicant_id VARCHAR(100) NOT NULL,
    applicant_role VARCHAR(50) NOT NULL,
    applicant_name VARCHAR(100) NOT NULL,
    proposed_role VARCHAR(100) NOT NULL,
    cover_note TEXT,
    status VARCHAR(30) DEFAULT 'PENDING',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    CONSTRAINT fk_rcr_paper FOREIGN KEY (paper_id) REFERENCES research_papers(id) ON DELETE CASCADE
);

-- 21. EVENTS TABLE
CREATE TABLE IF NOT EXISTS events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_type VARCHAR(50) NOT NULL,
    event_date VARCHAR(50),
    organizer VARCHAR(150),
    author_id VARCHAR(100),
    author_role VARCHAR(50),
    author_name VARCHAR(100),
    department_id VARCHAR(100),
    upvotes_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 22. EVENT LIKES TABLE
CREATE TABLE IF NOT EXISTS event_likes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    user_id VARCHAR(100) NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_event_user_like UNIQUE (event_id, user_id, user_role),
    CONSTRAINT fk_el_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- INITIAL SEED DATA
INSERT IGNORE INTO client_types (type_name) VALUES
('STARTUP'), ('MNC'), ('SME'), ('ENTERPRISE'), ('NGO');

INSERT IGNORE INTO badges (name, badge_type, icon_url, description, badge_color) VALUES
('Client Verified Project', 'CLIENT_VERIFIED', 'shield-check', 'Verified completion of industrial client project requirement', '#10B981'),
('Faculty Mentored Research', 'FACULTY_MENTORED', 'academic-cap', 'Mentored research publication or innovation paper', '#6366F1'),
('College Department Winner', 'COLLEGE_DEPARTMENT', 'award', 'Recognized project for department innovation excellence', '#F59E0B'),
('Hackathon Winner', 'HACKATHON_WINNER', 'trophy', '1st place in university wide hackathon challenge', '#EC4899');
