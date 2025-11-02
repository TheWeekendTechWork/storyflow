-- ============================================================================
-- StoryFlow - Updated Database Schema (v2.0)
-- ============================================================================
-- This file contains the complete updated schema with new features
-- Last Updated: November 2, 2025
-- Version: 2.0.0
--
-- SECTIONS:
-- 1. User Authentication Schema (Enhanced)
-- 2. Story Management Schema (Enhanced)
-- 3. Collaboration & Voting Schema
-- 4. Discovery & Engagement Schema (NEW)
-- 5. Analytics Schema (NEW)
-- 6. Indexes for Performance
-- 7. Views for Common Queries
-- ============================================================================

-- ============================================================================
-- SECTION 1: USER AUTHENTICATION SCHEMA (ENHANCED)
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'moderator', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT 1,
    CONSTRAINT username_length CHECK (length(username) >= 3 AND length(username) <= 30),
    CONSTRAINT email_format CHECK (email LIKE '%@%.%')
);

-- ============================================================================
-- SECTION 2: STORY MANAGEMENT SCHEMA (ENHANCED)
-- ============================================================================

-- Flow Metadata (Group of story paths)
CREATE TABLE IF NOT EXISTS flow_metadata (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        flow_id TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        created_by TEXT NOT NULL,
        user_id INTEGER REFERENCES users(id),
        is_published BOOLEAN DEFAULT 0,
        total_words INTEGER DEFAULT 0,
        total_contributors INTEGER DEFAULT 0,
        branch_count INTEGER DEFAULT 0,
        created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_edit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Story Status (Each story node - root or branch)
CREATE TABLE IF NOT EXISTS story_status (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        flow_id TEXT NOT NULL REFERENCES flow_metadata(flow_id),
        story_title TEXT NOT NULL,
        story_summary TEXT,
        total_words INTEGER NOT NULL DEFAULT 0,
    
        -- Story type and branching
        story_type TEXT NOT NULL DEFAULT 'root' CHECK (story_type IN ('root', 'branch')),
        parent_story_id INTEGER REFERENCES story_status(id) ON DELETE SET NULL,
        root_story_id INTEGER REFERENCES story_status(id) ON DELETE SET NULL,
        branch_point_word_count INTEGER DEFAULT 0,
        total_branches INTEGER DEFAULT 0,
    
        -- Status management
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'completed', 'cancelled', 'defunct')),
    
        -- Timestamps
        created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_date TIMESTAMP,
    
        -- Author information
        created_by TEXT NOT NULL,
        user_id INTEGER REFERENCES users(id),
    
        -- Metadata
        is_locked BOOLEAN DEFAULT 0,
        compressed_location TEXT,
        story_branching_id TEXT,
        popularity_score REAL DEFAULT 0.0,
    
        FOREIGN KEY (parent_story_id) REFERENCES story_status(id),
        FOREIGN KEY (root_story_id) REFERENCES story_status(id)
);

-- ============================================================================
-- SECTION 3: COLLABORATION & VOTING SCHEMA
-- ============================================================================

-- Story Contributors Junction Table (Enhanced)
CREATE TABLE IF NOT EXISTS story_contributors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id),
        username TEXT NOT NULL,
        contribution_words INTEGER DEFAULT 0,
        is_primary_author BOOLEAN DEFAULT 0,
        joined_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_contribution_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
        UNIQUE(story_id, username)
);

-- Story Branch Relationships
CREATE TABLE IF NOT EXISTS story_branches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        parent_story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        branch_story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        created_by TEXT NOT NULL,
        branch_point_word_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
        UNIQUE(parent_story_id, branch_story_id),
        FOREIGN KEY (parent_story_id) REFERENCES story_status(id),
        FOREIGN KEY (branch_story_id) REFERENCES story_status(id)
);

-- Cancellation Votes Table (Enhanced)
CREATE TABLE IF NOT EXISTS story_cancellation_votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id),
        username TEXT NOT NULL,
        vote TEXT NOT NULL CHECK (vote IN ('cancel', 'continue')),
        voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
        UNIQUE(story_id, user_id)
);

-- ============================================================================
-- SECTION 4: DISCOVERY & ENGAGEMENT SCHEMA (NEW)
-- ============================================================================

-- Bookmarks
CREATE TABLE IF NOT EXISTS bookmarks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        position_percentage REAL DEFAULT 0.0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
        UNIQUE(user_id, story_id)
);

-- Reading Progress
CREATE TABLE IF NOT EXISTS reading_progress (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        last_position INTEGER DEFAULT 0,
        last_read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_completed BOOLEAN DEFAULT 0,
    
        UNIQUE(user_id, story_id)
);

-- Story Tags
CREATE TABLE IF NOT EXISTS story_tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        tag TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
        UNIQUE(story_id, tag)
);

-- ============================================================================
-- SECTION 5: ANALYTICS SCHEMA (NEW)
-- ============================================================================

-- Story Metrics (Aggregated analytics)
CREATE TABLE IF NOT EXISTS story_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        story_id INTEGER UNIQUE NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        reads INTEGER DEFAULT 0,
        likes INTEGER DEFAULT 0,
        forks INTEGER DEFAULT 0,
        comments INTEGER DEFAULT 0,
        avg_read_time REAL DEFAULT 0.0,
        unique_readers INTEGER DEFAULT 0,
        last_metric_update TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leaderboards (Enhanced)
CREATE TABLE IF NOT EXISTS leaderboards (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        user_id INTEGER REFERENCES users(id),
        total_words INTEGER DEFAULT 0,
        total_stories INTEGER DEFAULT 0,
        total_branches_created INTEGER DEFAULT 0,
        avg_words_per_story REAL DEFAULT 0,
        ranking_position INTEGER,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 6: INDEXES FOR PERFORMANCE
-- ============================================================================

-- User indexes
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Flow metadata indexes
CREATE INDEX IF NOT EXISTS idx_flow_metadata_flow_id ON flow_metadata(flow_id);
CREATE INDEX IF NOT EXISTS idx_flow_metadata_created_by ON flow_metadata(created_by);
CREATE INDEX IF NOT EXISTS idx_flow_metadata_is_published ON flow_metadata(is_published);

-- Story status indexes
CREATE INDEX IF NOT EXISTS idx_story_status_flow_id ON story_status(flow_id);
CREATE INDEX IF NOT EXISTS idx_story_status_status ON story_status(status);
CREATE INDEX IF NOT EXISTS idx_story_status_type ON story_status(story_type);
CREATE INDEX IF NOT EXISTS idx_story_status_parent ON story_status(parent_story_id);
CREATE INDEX IF NOT EXISTS idx_story_status_root ON story_status(root_story_id);
CREATE INDEX IF NOT EXISTS idx_story_status_last_updated ON story_status(last_updated_timestamp);
CREATE INDEX IF NOT EXISTS idx_story_status_created_by ON story_status(created_by);
CREATE INDEX IF NOT EXISTS idx_story_status_user_id ON story_status(user_id);
CREATE INDEX IF NOT EXISTS idx_story_status_popularity ON story_status(popularity_score DESC);

-- Composite index requested: status + total_words
CREATE INDEX IF NOT EXISTS idx_story_status_status_total_words ON story_status(status, total_words DESC);

-- Contributors indexes
CREATE INDEX IF NOT EXISTS idx_story_contributors_story ON story_contributors(story_id);
CREATE INDEX IF NOT EXISTS idx_story_contributors_username ON story_contributors(username);
CREATE INDEX IF NOT EXISTS idx_story_contributors_user_id ON story_contributors(user_id);
CREATE INDEX IF NOT EXISTS idx_story_contributors_contribution ON story_contributors(contribution_words DESC);
CREATE INDEX IF NOT EXISTS idx_story_contributors_primary ON story_contributors(is_primary_author);

-- Composite index requested: story_id + user_id
CREATE INDEX IF NOT EXISTS idx_story_contributors_story_user ON story_contributors(story_id, user_id);

-- Branch relationships indexes
CREATE INDEX IF NOT EXISTS idx_story_branches_parent ON story_branches(parent_story_id);
CREATE INDEX IF NOT EXISTS idx_story_branches_branch ON story_branches(branch_story_id);

-- Cancellation votes indexes
CREATE INDEX IF NOT EXISTS idx_cancellation_votes_story ON story_cancellation_votes(story_id);
CREATE INDEX IF NOT EXISTS idx_cancellation_votes_user ON story_cancellation_votes(user_id);

-- Bookmark indexes
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_story ON bookmarks(story_id);

-- Reading progress indexes
CREATE INDEX IF NOT EXISTS idx_reading_progress_user ON reading_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_reading_progress_story ON reading_progress(story_id);
CREATE INDEX IF NOT EXISTS idx_reading_progress_completed ON reading_progress(is_completed);

-- Story tags indexes
CREATE INDEX IF NOT EXISTS idx_story_tags_story ON story_tags(story_id);
CREATE INDEX IF NOT EXISTS idx_story_tags_tag ON story_tags(tag);

-- Story metrics indexes
CREATE INDEX IF NOT EXISTS idx_story_metrics_story ON story_metrics(story_id);
CREATE INDEX IF NOT EXISTS idx_story_metrics_reads ON story_metrics(reads DESC);
CREATE INDEX IF NOT EXISTS idx_story_metrics_likes ON story_metrics(likes DESC);
CREATE INDEX IF NOT EXISTS idx_story_metrics_popularity ON story_metrics(unique_readers DESC);

-- Leaderboards indexes
CREATE INDEX IF NOT EXISTS idx_leaderboards_username ON leaderboards(username);
CREATE INDEX IF NOT EXISTS idx_leaderboards_user_id ON leaderboards(user_id);
CREATE INDEX IF NOT EXISTS idx_leaderboards_total_words ON leaderboards(total_words DESC);
CREATE INDEX IF NOT EXISTS idx_leaderboards_ranking ON leaderboards(ranking_position);

-- ============================================================================
-- SECTION 7: VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View: Root stories with complete metrics
CREATE VIEW IF NOT EXISTS root_stories_view AS
SELECT 
        s.id,
        s.flow_id,
        s.story_title,
        s.story_summary,
        s.total_words,
        s.status,
        s.created_by,
        s.created_timestamp,
        s.total_branches,
        s.popularity_score,
        COUNT(DISTINCT c.username) as contributor_count,
        COALESCE(m.reads, 0) as total_reads,
        COALESCE(m.likes, 0) as total_likes,
        COALESCE(m.unique_readers, 0) as unique_readers
FROM story_status s
LEFT JOIN story_contributors c ON s.id = c.story_id
LEFT JOIN story_metrics m ON s.id = m.story_id
WHERE s.story_type = 'root'
GROUP BY s.id;

-- View: Trending stories (based on recent activity)
CREATE VIEW IF NOT EXISTS trending_stories_view AS
SELECT 
        s.id,
        s.flow_id,
        s.story_title,
        s.story_summary,
        s.total_words,
        s.popularity_score,
        m.reads,
        m.unique_readers,
        s.last_updated_timestamp
FROM story_status s
LEFT JOIN story_metrics m ON s.id = m.story_id
WHERE s.status = 'in_progress'
    AND s.last_updated_timestamp > datetime('now', '-30 days')
ORDER BY s.popularity_score DESC, m.reads DESC;

-- View: User contribution summary
CREATE VIEW IF NOT EXISTS user_contribution_summary AS
SELECT 
        u.id as user_id,
        u.username,
        u.display_name,
        COUNT(DISTINCT c.story_id) as stories_contributed,
        SUM(c.contribution_words) as total_words_contributed,
        COUNT(DISTINCT CASE WHEN c.is_primary_author = 1 THEN c.story_id END) as stories_authored,
        MAX(c.last_contribution_date) as last_contribution_date
FROM users u
LEFT JOIN story_contributors c ON u.id = c.user_id
GROUP BY u.id, u.username, u.display_name;

-- View: Defunct stories (inactive for 3+ months)
CREATE VIEW IF NOT EXISTS defunct_stories_view AS
SELECT 
        id,
        flow_id,
        story_title,
        total_words,
        status,
        last_updated_timestamp,
        CAST((julianday('now') - julianday(last_updated_timestamp)) AS INTEGER) as days_inactive
FROM story_status
WHERE status = 'in_progress'
    AND last_updated_timestamp < datetime('now', '-3 months');

-- View: Popular tags
CREATE VIEW IF NOT EXISTS popular_tags_view AS
SELECT 
        tag,
        COUNT(DISTINCT story_id) as story_count,
        SUM(s.total_words) as total_words_in_tag
FROM story_tags t
JOIN story_status s ON t.story_id = s.id
WHERE s.status IN ('in_progress', 'completed')
GROUP BY tag
ORDER BY story_count DESC;

-- View: Active flows (top-level in-progress flows for display)
CREATE VIEW IF NOT EXISTS v_active_flows AS
SELECT f.flow_id, f.title, f.created_by, f.total_words, f.branch_count, f.total_contributors
FROM flow_metadata f
WHERE f.is_published = 1
    AND EXISTS (SELECT 1 FROM story_status s WHERE s.flow_id = f.flow_id AND s.status = 'in_progress' AND s.story_type = 'root')
ORDER BY f.total_words DESC;

-- View: Leaderboard ranks (computed rank using total_words)
CREATE VIEW IF NOT EXISTS v_leaderboard_ranks AS
SELECT username, total_words, ranking_position, ROW_NUMBER() OVER (ORDER BY total_words DESC) as computed_rank
FROM leaderboards;

-- ============================================================================
-- SECTION 8: TRIGGERS (AUTO-UPDATES)
-- ============================================================================

-- Ensure a story_metrics row exists when a story_status row is created
CREATE TRIGGER IF NOT EXISTS trg_after_story_status_insert
AFTER INSERT ON story_status
BEGIN
    INSERT OR IGNORE INTO story_metrics (story_id, reads, likes, forks, comments, avg_read_time, unique_readers, last_metric_update)
    VALUES (NEW.id, 0, 0, 0, 0, 0.0, 0, CURRENT_TIMESTAMP);
END;

-- When a branch is added, increment parent's total_branches and update flow branch_count
CREATE TRIGGER IF NOT EXISTS trg_after_story_branches_insert
AFTER INSERT ON story_branches
BEGIN
    UPDATE story_status
    SET total_branches = COALESCE(total_branches,0) + 1
    WHERE id = NEW.parent_story_id;

    UPDATE flow_metadata
    SET branch_count = (
        SELECT COALESCE(SUM(total_branches),0) FROM story_status WHERE flow_id = (SELECT flow_id FROM story_status WHERE id = NEW.parent_story_id)
    )
    WHERE flow_id = (SELECT flow_id FROM story_status WHERE id = NEW.parent_story_id);
END;

-- When a contributor is added/updated, upsert leaderboard aggregates for that username
CREATE TRIGGER IF NOT EXISTS trg_after_story_contributors_upsert
AFTER INSERT ON story_contributors
BEGIN
    INSERT INTO leaderboards (username, user_id, total_words, total_stories, avg_words_per_story, last_updated)
    VALUES (
        NEW.username,
        NEW.user_id,
        (SELECT COALESCE(SUM(contribution_words),0) FROM story_contributors WHERE username = NEW.username),
        (SELECT COUNT(DISTINCT story_id) FROM story_contributors WHERE username = NEW.username),
        (SELECT CASE WHEN COUNT(DISTINCT story_id)=0 THEN 0 ELSE ROUND(1.0 * SUM(contribution_words)/COUNT(DISTINCT story_id),2) END FROM story_contributors WHERE username = NEW.username),
        CURRENT_TIMESTAMP
    )
    ON CONFLICT(username) DO UPDATE SET
        total_words = excluded.total_words,
        total_stories = excluded.total_stories,
        avg_words_per_story = excluded.avg_words_per_story,
        last_updated = CURRENT_TIMESTAMP,
        user_id = excluded.user_id;
END;

-- When contributors are updated (e.g. contribution_words changed), refresh leaderboard
CREATE TRIGGER IF NOT EXISTS trg_after_story_contributors_update
AFTER UPDATE OF contribution_words ON story_contributors
BEGIN
    INSERT INTO leaderboards (username, user_id, total_words, total_stories, avg_words_per_story, last_updated)
    VALUES (
        NEW.username,
        NEW.user_id,
        (SELECT COALESCE(SUM(contribution_words),0) FROM story_contributors WHERE username = NEW.username),
        (SELECT COUNT(DISTINCT story_id) FROM story_contributors WHERE username = NEW.username),
        (SELECT CASE WHEN COUNT(DISTINCT story_id)=0 THEN 0 ELSE ROUND(1.0 * SUM(contribution_words)/COUNT(DISTINCT story_id),2) END FROM story_contributors WHERE username = NEW.username),
        CURRENT_TIMESTAMP
    )
    ON CONFLICT(username) DO UPDATE SET
        total_words = excluded.total_words,
        total_stories = excluded.total_stories,
        avg_words_per_story = excluded.avg_words_per_story,
        last_updated = CURRENT_TIMESTAMP,
        user_id = excluded.user_id;
END;

-- Optionally: trigger to refresh story_metrics when reads/likes/forks are inserted elsewhere
-- (Implementers may call stored procedures or background jobs to recalc heavy aggregates)

-- ============================================================================
-- END OF SCHEMA FILE
-- ============================================================================
-- Version: 2.0.0
-- Database Type: SQLite 3 (with PostgreSQL compatibility notes)
-- Last Updated: November 2, 2025
-- 
-- NEW FEATURES IN v2.0:
-- ✅ User roles (user, moderator, admin) and bio field
-- ✅ Story summaries and popularity scoring
-- ✅ Primary author tracking in contributors
-- ✅ Bookmarks table for reader features
-- ✅ Reading progress tracking with completion status
-- ✅ Story tags for discovery and filtering
-- ✅ Story metrics for analytics dashboard
-- ✅ Enhanced leaderboards with branches and ranking
-- ✅ New views for trending stories and user stats
-- ✅ Comprehensive indexing for all new tables
-- ============================================================================
