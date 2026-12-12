-- ==============================================================================
-- SMART CAMPUS 360 - DATABASE SCHEMA (MySQL 8.0+)
-- Institutional Target: Government Engineering College, Mosalehosahalli (Hassan)
-- Unified Database for Indoor Navigation, Lost & Found, and Exam Management
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS smart_campus_360
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE smart_campus_360;

-- ------------------------------------------------------------------------------
-- 1. USERS & ROLE-BASED ACCESS CONTROL (RBAC)
-- Base roles: main_admin, teacher, student, visitor.
-- Scoped admin access is stored separately so faculty keep their account role.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('main_admin', 'teacher', 'student', 'visitor') NOT NULL DEFAULT 'student',
    admin_scope VARCHAR(30) NULL COMMENT 'Optional scoped admin module: lost_found, navigation, or exam',
    department VARCHAR(100) NULL COMMENT 'e.g. CSE, ECE, ME, Civil, Basic Science, Admin',
    phone VARCHAR(20) NULL,
    usn_or_emp_id VARCHAR(50) NULL COMMENT 'University USN for students, Employee ID for teachers/staff',
    designation VARCHAR(100) NULL COMMENT 'e.g. Professor, Assistant Professor, HOD',
    semester VARCHAR(20) NULL COMMENT 'For students: e.g. 1st Sem, 3rd Sem, 5th Sem, 7th Sem',
    purpose_of_visit VARCHAR(150) NULL COMMENT 'For visitors: e.g. Campus Tour, Parent Meeting, Admission Enquiry',
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    phone_verified_at DATETIME NULL,
    is_verified BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Teachers require Main Admin verification',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    reset_token VARCHAR(100) NULL,
    reset_token_expiry DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_role (role),
    INDEX idx_user_email (email),
    UNIQUE KEY uq_users_role_identifier (role, usn_or_emp_id),
    INDEX idx_reset_token (reset_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------------------------
-- 2. MODULE 1: SMART CAMPUS NAVIGATION TABLES
-- Nodes, Waypoints, POIs, and Route Graph (A* / Dijkstra)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS navigation_nodes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    node_code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Unique identifier e.g. NODE_MAIN_GATE',
    name VARCHAR(150) NOT NULL COMMENT 'Display name of the location',
    building VARCHAR(100) NOT NULL COMMENT 'Building / Block name',
    floor VARCHAR(50) NOT NULL DEFAULT 'Ground Floor' COMMENT 'Ground Floor, 1st Floor, Campus Grounds, etc.',
    category ENUM('Classroom', 'Laboratory', 'HOD Room', 'HOD Office', 'Office', 'Library', 'Canteen', 'Restroom', 'Gate', 'Sports Ground', 'Auditorium', 'Corridor', 'Staircase', 'Hostel', 'Workshop', 'Landmark') NOT NULL DEFAULT 'Classroom',
    description TEXT NULL,
    x_coord INT NOT NULL DEFAULT 0 COMMENT 'X coordinate on 2D floorplan/canvas',
    y_coord INT NOT NULL DEFAULT 0 COMMENT 'Y coordinate on 2D floorplan/canvas',
    photo_url VARCHAR(255) NULL COMMENT 'Relative URL to real/sample 360 or POV photograph',
    is_panoramic BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Marks 360-degree panoramic photograph (Phase 3)',
    is_accessible BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Wheelchair / Universal accessibility',
    is_sample_data BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Explicit marker for sample/unverified data',
    is_published BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Phase 8: Main Admin location publication (hidden from public map when false)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_node_building (building),
    INDEX idx_node_floor (floor),
    INDEX idx_node_category (category),
    INDEX idx_node_published (is_published)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS navigation_edges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    source_node_id INT NOT NULL,
    target_node_id INT NOT NULL,
    distance_meters FLOAT NOT NULL DEFAULT 10.0 COMMENT 'Distance in meters for A*/Dijkstra edge weight',
    direction_hint VARCHAR(255) NULL COMMENT 'Instruction hint e.g., "Walk straight towards the library foyer"',
    is_bidirectional BOOLEAN NOT NULL DEFAULT TRUE,
    is_sample_data BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (source_node_id) REFERENCES navigation_nodes(id) ON DELETE CASCADE,
    FOREIGN KEY (target_node_id) REFERENCES navigation_nodes(id) ON DELETE CASCADE,
    INDEX idx_edge_source (source_node_id),
    INDEX idx_edge_target (target_node_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS campus_floor_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    building VARCHAR(100) NOT NULL COMMENT 'Building / Block name',
    floor VARCHAR(50) NOT NULL DEFAULT 'Ground Floor',
    title VARCHAR(150) NOT NULL COMMENT 'Display title of the digital floor plan',
    image_url VARCHAR(255) NULL COMMENT 'Uploaded floor plan image reference',
    is_sample_data BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_plan_building (building)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------------------------
-- 2b. EXAM ROOM FINDER - hall allotments published by the Main Admin
-- Each row binds one exam (subject + date + time window) to a published
-- navigation node; the audience alert links students to the Exam Room Finder.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS exam_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subject_code VARCHAR(30) NOT NULL COMMENT 'e.g. 21CS401',
    subject_name VARCHAR(150) NOT NULL COMMENT 'e.g. Data Structures',
    exam_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    session VARCHAR(20) NULL COMMENT 'FN / AN shift label',
    room_node_id INT NULL COMMENT 'Exam hall (published navigation node); NULL when only a room number is given',
    room_number VARCHAR(50) NULL COMMENT 'Human room/hall number typed by admin, e.g. A-101',
    audience_role VARCHAR(30) NOT NULL DEFAULT 'student' COMMENT 'student | teacher (invigilation)',
    department VARCHAR(100) NULL COMMENT 'NULL = all departments',
    semester VARCHAR(20) NULL COMMENT 'NULL = all semesters',
    instructions TEXT NULL,
    attachment_url VARCHAR(255) NULL COMMENT 'Optional uploaded notice/timetable (PDF or image)',
    attachment_name VARCHAR(150) NULL COMMENT 'Original filename shown to the user',
    notified_at DATETIME NULL COMMENT 'Set once the allotment alert was sent',
    notify_count INT NOT NULL DEFAULT 0,
    created_by_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_node_id) REFERENCES navigation_nodes(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_exam_date (exam_date),
    INDEX idx_exam_room (room_node_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------------------------
-- 3. MODULE 2: AI LOST & FOUND TABLES
-- Item logs, feature vector embeddings, match recommendations
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lost_found_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    report_type ENUM('lost', 'found') NOT NULL,
    title VARCHAR(150) NOT NULL,
    category ENUM('Electronics', 'ID Cards & Docs', 'Books & Stationery', 'Personal Items', 'Valuables', 'Other') NOT NULL DEFAULT 'Other',
    location_reported VARCHAR(150) NOT NULL COMMENT 'Campus location where item was lost or found',
    date_time_reported DATETIME NOT NULL COMMENT 'Incident date and approximate time',
    description TEXT NOT NULL,
    photo_url VARCHAR(255) NULL COMMENT 'Photograph uploaded by reporter',
    image_feature_vector MEDIUMTEXT NULL COMMENT 'JSON serialized {model, vector, pre} embedding for AI similarity matching',
    color_hint VARCHAR(30) NULL COMMENT 'Phase 4: dominant item colour for contextual ranking',
    status ENUM('open', 'matched', 'claimed', 'closed') NOT NULL DEFAULT 'open',
    contact_phone VARCHAR(20) NULL,
    resolution_note TEXT NULL COMMENT 'Phase 4: admin dispute / handover remarks',
    claimed_by_user_id INT NULL,
    verified_by_admin_id INT NULL,
    collected_at DATETIME NULL,
    is_duplicate BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Phase 5: same-user duplicate report flag',
    duplicate_of_id INT NULL COMMENT 'Phase 5: earlier report this duplicate links to',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (claimed_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (verified_by_admin_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (duplicate_of_id) REFERENCES lost_found_items(id) ON DELETE SET NULL,
    INDEX idx_lf_type (report_type),
    INDEX idx_lf_status (status),
    INDEX idx_lf_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lost_found_matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lost_item_id INT NOT NULL,
    found_item_id INT NOT NULL,
    similarity_score FLOAT NOT NULL COMMENT 'Score between 0.0 and 1.0 calculated by AI matcher',
    composite_score FLOAT NULL COMMENT 'Phase 4: image + category/colour/date/location blend',
    factors TEXT NULL COMMENT 'Phase 4/5: JSON breakdown of contextual signals (Phase 5 adds text)',
    status ENUM('suggested', 'verified', 'rejected') NOT NULL DEFAULT 'suggested',
    decided_by_admin_id INT NULL COMMENT 'Phase 5: Main Admin who confirmed/rejected the pairing',
    decided_at DATETIME NULL,
    rejected_reason VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lost_item_id) REFERENCES lost_found_items(id) ON DELETE CASCADE,
    FOREIGN KEY (found_item_id) REFERENCES lost_found_items(id) ON DELETE CASCADE,
    FOREIGN KEY (decided_by_admin_id) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY uq_item_match (lost_item_id, found_item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lost_found_claims (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    claimant_id INT NOT NULL,
    proof_statement TEXT NOT NULL COMMENT 'Claimant ownership statement (never shown publicly)',
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    decided_by_admin_id INT NULL,
    decision_note TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    decided_at DATETIME NULL,
    FOREIGN KEY (item_id) REFERENCES lost_found_items(id) ON DELETE CASCADE,
    FOREIGN KEY (claimant_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (decided_by_admin_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_claim_item (item_id),
    INDEX idx_claim_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    category ENUM('match', 'claim', 'return', 'admin', 'system', 'exam') NOT NULL DEFAULT 'system',
    link_url VARCHAR(255) NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    dedup_key VARCHAR(120) NULL COMMENT 'Phase 5: idempotency key preventing duplicate alerts per match/event',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notif_user (user_id),
    INDEX idx_notif_read (is_read),
    UNIQUE KEY uq_notif_dedup (dedup_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------------------------
-- 4. AUDIT LOGS TABLE
-- Global auditing of security, administration, and critical transactions
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action VARCHAR(100) NOT NULL,
    module ENUM('AUTH', 'NAVIGATION', 'LOST_FOUND', 'ADMIN', 'EXAM') NOT NULL,
    details TEXT NULL,
    ip_address VARCHAR(50) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_audit_module (module),
    INDEX idx_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------------------------
-- 8. REAL SMS OTP VERIFICATION & STAGING TABLES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pending_registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    challenge_token VARCHAR(64) NOT NULL UNIQUE,
    role VARCHAR(20) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL,
    department VARCHAR(100) NOT NULL,
    phone_e164 VARCHAR(20) NOT NULL,
    usn_or_emp_id VARCHAR(50) NOT NULL,
    semester VARCHAR(20) NULL,
    designation VARCHAR(100) NULL,
    password_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    consumed_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pending_reg_email (email),
    INDEX idx_pending_reg_phone (phone_e164),
    INDEX idx_pending_reg_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS otp_verifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    challenge_id VARCHAR(64) NOT NULL UNIQUE,
    purpose VARCHAR(32) NOT NULL,
    user_id INT NULL,
    pending_registration_id INT NULL,
    phone_e164 VARCHAR(20) NULL,
    email VARCHAR(120) NULL,
    otp_hash VARCHAR(128) NOT NULL,
    otp_salt VARCHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    resend_available_at DATETIME NOT NULL,
    verified_at DATETIME NULL,
    reset_grant_hash VARCHAR(128) NULL,
    reset_grant_expires_at DATETIME NULL,
    consumed_at DATETIME NULL,
    invalidated_at DATETIME NULL,
    attempt_count INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 5,
    provider_name VARCHAR(30) NULL,
    provider_message_id VARCHAR(120) NULL,
    delivery_status VARCHAR(30) NOT NULL DEFAULT 'pending',
    delivery_detail VARCHAR(255) NULL,
    request_ip VARCHAR(50) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (pending_registration_id) REFERENCES pending_registrations(id) ON DELETE CASCADE,
    INDEX idx_otp_purpose (purpose),
    INDEX idx_otp_phone (phone_e164),
    INDEX idx_otp_msg (provider_message_id),
    INDEX idx_otp_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
