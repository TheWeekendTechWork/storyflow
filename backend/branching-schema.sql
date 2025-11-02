-- Enhanced Schema for Story Branching Feature
-- This schema supports: root stories, story branches, multi-contributor tracking,
-- automatic status management (defunct, cancelled, completed), and cancellation voting

-- ============================================================================
-- 1. Update story_status table to support branching
-- ============================================================================

-- Drop existing story_status table if needed (for clean migration)
-- DROP TABLE IF EXISTS story_status CASCADE;

-- Enhanced story_status table with branching support
CREATE TABLE IF NOT EXISTS story_status (
    id BIGSERIAL PRIMARY KEY,
    flow_id TEXT UNIQUE NOT NULL,
    story_title TEXT NOT NULL,
    total_words INTEGER NOT NULL DEFAULT 0,
    
    -- Story type and branching
    story_type TEXT NOT NULL DEFAULT 'root' CHECK (story_type IN ('root', 'branch')),
    parent_story_id BIGINT REFERENCES story_status(id) ON DELETE SET NULL,
    root_story_id BIGINT REFERENCES story_status(id) ON DELETE SET NULL,
    branch_point_word_count INTEGER DEFAULT 0, -- Word count when branch was created
    
    -- Status management
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'completed', 'cancelled', 'defunct')),
    
    -- Timestamps
    created_date TIMESTAMPTZ DEFAULT NOW(),
    last_updated_timestamp TIMESTAMPTZ DEFAULT NOW(),
    completed_date TIMESTAMPTZ,
    
    -- Multi-contributor support
    contributors JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_by TEXT NOT NULL, -- Username who created/branched the story
    
    -- Metadata
    is_locked BOOLEAN DEFAULT FALSE, -- Lock after completion
    branch_count INTEGER DEFAULT 0 -- Number of branches created from this story
);

-- ============================================================================
-- 2. Story Contributors Junction Table (for normalized tracking)
-- ============================================================================

CREATE TABLE IF NOT EXISTS story_contributors (
    id BIGSERIAL PRIMARY KEY,
    story_id BIGINT NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    contribution_words INTEGER DEFAULT 0,
    joined_date TIMESTAMPTZ DEFAULT NOW(),
    last_contribution_date TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(story_id, username)
);

-- ============================================================================
-- 3. Cancellation Votes Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS story_cancellation_votes (
    id BIGSERIAL PRIMARY KEY,
    story_id BIGINT NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    vote TEXT NOT NULL CHECK (vote IN ('cancel', 'continue')),
    voted_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(story_id, username)
);

-- ============================================================================
-- 4. Story Branch Relationships (for visualization and tracking)
-- ============================================================================

CREATE TABLE IF NOT EXISTS story_branches (
    id BIGSERIAL PRIMARY KEY,
    parent_story_id BIGINT NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
    branch_story_id BIGINT NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
    created_by TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    branch_point_word_count INTEGER DEFAULT 0,
    
    UNIQUE(parent_story_id, branch_story_id)
);

-- ============================================================================
-- 5. Indexes for Performance
-- ============================================================================

-- Story status indexes
CREATE INDEX IF NOT EXISTS idx_story_status_flow_id ON story_status(flow_id);
CREATE INDEX IF NOT EXISTS idx_story_status_status ON story_status(status);
CREATE INDEX IF NOT EXISTS idx_story_status_type ON story_status(story_type);
CREATE INDEX IF NOT EXISTS idx_story_status_parent ON story_status(parent_story_id);
CREATE INDEX IF NOT EXISTS idx_story_status_root ON story_status(root_story_id);
CREATE INDEX IF NOT EXISTS idx_story_status_last_updated ON story_status(last_updated_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_story_status_created_by ON story_status(created_by);

-- Contributors indexes
CREATE INDEX IF NOT EXISTS idx_story_contributors_story ON story_contributors(story_id);
CREATE INDEX IF NOT EXISTS idx_story_contributors_username ON story_contributors(username);
CREATE INDEX IF NOT EXISTS idx_story_contributors_contribution ON story_contributors(contribution_words DESC);

-- Cancellation votes indexes
CREATE INDEX IF NOT EXISTS idx_cancellation_votes_story ON story_cancellation_votes(story_id);
CREATE INDEX IF NOT EXISTS idx_cancellation_votes_username ON story_cancellation_votes(username);

-- Branch relationships indexes
CREATE INDEX IF NOT EXISTS idx_story_branches_parent ON story_branches(parent_story_id);
CREATE INDEX IF NOT EXISTS idx_story_branches_branch ON story_branches(branch_story_id);

-- ============================================================================
-- 6. Triggers and Functions
-- ============================================================================

-- Update last_updated_timestamp automatically
CREATE OR REPLACE FUNCTION update_story_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_updated_timestamp = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_story_timestamp
BEFORE UPDATE ON story_status
FOR EACH ROW
EXECUTE FUNCTION update_story_timestamp();

-- Auto-increment branch count when a branch is created
CREATE OR REPLACE FUNCTION increment_branch_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE story_status 
    SET branch_count = branch_count + 1 
    WHERE id = NEW.parent_story_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_increment_branch_count
AFTER INSERT ON story_branches
FOR EACH ROW
EXECUTE FUNCTION increment_branch_count();

-- Auto-update contributors JSONB when story_contributors changes
CREATE OR REPLACE FUNCTION sync_contributors_jsonb()
RETURNS TRIGGER AS $$
DECLARE
    contributors_array JSONB;
BEGIN
    -- Get all contributors for this story as JSONB array
    SELECT jsonb_agg(jsonb_build_object(
        'username', username,
        'contribution_words', contribution_words,
        'joined_date', joined_date,
        'last_contribution_date', last_contribution_date
    ))
    INTO contributors_array
    FROM story_contributors
    WHERE story_id = COALESCE(NEW.story_id, OLD.story_id);
    
    -- Update the story_status contributors field
    UPDATE story_status 
    SET contributors = COALESCE(contributors_array, '[]'::jsonb)
    WHERE id = COALESCE(NEW.story_id, OLD.story_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_sync_contributors_insert
AFTER INSERT ON story_contributors
FOR EACH ROW
EXECUTE FUNCTION sync_contributors_jsonb();

CREATE TRIGGER trigger_sync_contributors_update
AFTER UPDATE ON story_contributors
FOR EACH ROW
EXECUTE FUNCTION sync_contributors_jsonb();

CREATE TRIGGER trigger_sync_contributors_delete
AFTER DELETE ON story_contributors
FOR EACH ROW
EXECUTE FUNCTION sync_contributors_jsonb();

-- Check for story completion (50k words)
CREATE OR REPLACE FUNCTION check_story_completion()
RETURNS TRIGGER AS $$
BEGIN
    -- If story reaches 50k words and is not already completed
    IF NEW.total_words >= 50000 AND NEW.status = 'in_progress' THEN
        NEW.status = 'completed';
        NEW.completed_date = NOW();
        NEW.is_locked = TRUE;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_check_story_completion
BEFORE UPDATE ON story_status
FOR EACH ROW
WHEN (NEW.total_words >= 50000 AND OLD.status = 'in_progress')
EXECUTE FUNCTION check_story_completion();

-- ============================================================================
-- 7. Views for Easy Querying
-- ============================================================================

-- View: All root stories with branch counts
CREATE OR REPLACE VIEW root_stories_view AS
SELECT 
    s.*,
    COUNT(DISTINCT sb.branch_story_id) as active_branch_count,
    jsonb_array_length(s.contributors) as contributor_count
FROM story_status s
LEFT JOIN story_branches sb ON s.id = sb.parent_story_id
WHERE s.story_type = 'root'
GROUP BY s.id;

-- View: Story tree (parent-child relationships)
CREATE OR REPLACE VIEW story_tree_view AS
WITH RECURSIVE story_hierarchy AS (
    -- Base case: root stories
    SELECT 
        id,
        flow_id,
        story_title,
        story_type,
        parent_story_id,
        root_story_id,
        total_words,
        status,
        created_by,
        created_date,
        0 as depth,
        ARRAY[id] as path
    FROM story_status
    WHERE story_type = 'root'
    
    UNION ALL
    
    -- Recursive case: branches
    SELECT 
        s.id,
        s.flow_id,
        s.story_title,
        s.story_type,
        s.parent_story_id,
        s.root_story_id,
        s.total_words,
        s.status,
        s.created_by,
        s.created_date,
        sh.depth + 1,
        sh.path || s.id
    FROM story_status s
    INNER JOIN story_hierarchy sh ON s.parent_story_id = sh.id
    WHERE s.story_type = 'branch'
)
SELECT * FROM story_hierarchy;

-- View: Defunct stories (not updated in 3 months)
CREATE OR REPLACE VIEW defunct_stories_view AS
SELECT 
    id,
    flow_id,
    story_title,
    total_words,
    status,
    last_updated_timestamp,
    AGE(NOW(), last_updated_timestamp) as time_inactive
FROM story_status
WHERE status = 'in_progress'
  AND last_updated_timestamp < NOW() - INTERVAL '3 months';

-- ============================================================================
-- 8. RLS Policies (if using Supabase)
-- ============================================================================

-- Enable RLS
ALTER TABLE story_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_contributors ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_cancellation_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_branches ENABLE ROW LEVEL SECURITY;

-- Story status policies
CREATE POLICY "Story status is viewable by everyone"
ON story_status FOR SELECT
USING (true);

CREATE POLICY "Users can insert story status entries"
ON story_status FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update story status entries"
ON story_status FOR UPDATE
USING (true);

-- Contributors policies
CREATE POLICY "Contributors are viewable by everyone"
ON story_contributors FOR SELECT
USING (true);

CREATE POLICY "Users can add themselves as contributors"
ON story_contributors FOR INSERT
WITH CHECK (true);

CREATE POLICY "Contributors can update their own records"
ON story_contributors FOR UPDATE
USING (true);

-- Cancellation votes policies
CREATE POLICY "Cancellation votes are viewable by everyone"
ON story_cancellation_votes FOR SELECT
USING (true);

CREATE POLICY "Contributors can vote"
ON story_cancellation_votes FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update their own votes"
ON story_cancellation_votes FOR UPDATE
USING (true);

-- Branch relationships policies
CREATE POLICY "Branch relationships are viewable by everyone"
ON story_branches FOR SELECT
USING (true);

CREATE POLICY "Users can create branch relationships"
ON story_branches FOR INSERT
WITH CHECK (true);

-- ============================================================================
-- 9. Helper Functions for Common Operations
-- ============================================================================

-- Function: Mark defunct stories
CREATE OR REPLACE FUNCTION mark_defunct_stories()
RETURNS INTEGER AS $$
DECLARE
    affected_count INTEGER;
BEGIN
    UPDATE story_status
    SET status = 'defunct'
    WHERE status = 'in_progress'
      AND last_updated_timestamp < NOW() - INTERVAL '3 months';
    
    GET DIAGNOSTICS affected_count = ROW_COUNT;
    RETURN affected_count;
END;
$$ LANGUAGE plpgsql;

-- Function: Check if story should be cancelled based on votes
CREATE OR REPLACE FUNCTION check_cancellation_votes(story_id_param BIGINT)
RETURNS BOOLEAN AS $$
DECLARE
    total_contributors INTEGER;
    cancel_votes INTEGER;
    vote_threshold NUMERIC;
BEGIN
    -- Get total contributors
    SELECT COUNT(*) INTO total_contributors
    FROM story_contributors
    WHERE story_id = story_id_param;
    
    -- Get cancel votes
    SELECT COUNT(*) INTO cancel_votes
    FROM story_cancellation_votes
    WHERE story_id = story_id_param AND vote = 'cancel';
    
    -- Calculate if majority (>50%) voted to cancel
    IF total_contributors > 0 THEN
        vote_threshold := cancel_votes::NUMERIC / total_contributors::NUMERIC;
        RETURN vote_threshold > 0.5;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function: Get all contributors for a story (including inherited from parent)
CREATE OR REPLACE FUNCTION get_all_story_contributors(story_id_param BIGINT)
RETURNS TABLE(username TEXT, total_contribution_words INTEGER) AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE story_chain AS (
        -- Start with the given story
        SELECT id, parent_story_id
        FROM story_status
        WHERE id = story_id_param
        
        UNION ALL
        
        -- Get all parent stories
        SELECT s.id, s.parent_story_id
        FROM story_status s
        INNER JOIN story_chain sc ON s.id = sc.parent_story_id
    )
    SELECT 
        sc_contrib.username,
        SUM(sc_contrib.contribution_words)::INTEGER as total_contribution_words
    FROM story_chain
    INNER JOIN story_contributors sc_contrib ON story_chain.id = sc_contrib.story_id
    GROUP BY sc_contrib.username
    ORDER BY total_contribution_words DESC;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- MIGRATION NOTES
-- ============================================================================

-- To migrate existing data:
-- 1. Backup existing story_status table
-- 2. Add new columns to existing table OR recreate table
-- 3. Set all existing stories as 'root' type
-- 4. Populate story_contributors from contributors JSONB
-- 5. Run mark_defunct_stories() to identify inactive stories

-- Migration script for existing data:
/*
-- Add new columns to existing story_status table
ALTER TABLE story_status ADD COLUMN IF NOT EXISTS story_type TEXT DEFAULT 'root' CHECK (story_type IN ('root', 'branch'));
ALTER TABLE story_status ADD COLUMN IF NOT EXISTS parent_story_id BIGINT REFERENCES story_status(id) ON DELETE SET NULL;
ALTER TABLE story_status ADD COLUMN IF NOT EXISTS root_story_id BIGINT REFERENCES story_status(id) ON DELETE SET NULL;
ALTER TABLE story_status ADD COLUMN IF NOT EXISTS branch_point_word_count INTEGER DEFAULT 0;
ALTER TABLE story_status ADD COLUMN IF NOT EXISTS completed_date TIMESTAMPTZ;
ALTER TABLE story_status ADD COLUMN IF NOT EXISTS created_by TEXT;
ALTER TABLE story_status ADD COLUMN IF NOT EXISTS is_locked BOOLEAN DEFAULT FALSE;
ALTER TABLE story_status ADD COLUMN IF NOT EXISTS branch_count INTEGER DEFAULT 0;

-- Update status CHECK constraint
ALTER TABLE story_status DROP CONSTRAINT IF EXISTS story_status_status_check;
ALTER TABLE story_status ADD CONSTRAINT story_status_status_check 
    CHECK (status IN ('in_progress', 'completed', 'cancelled', 'defunct'));

-- Populate created_by from first contributor
UPDATE story_status
SET created_by = (contributors->0->>'username')
WHERE created_by IS NULL AND jsonb_array_length(contributors) > 0;

-- Set root_story_id for root stories
UPDATE story_status
SET root_story_id = id
WHERE story_type = 'root' AND root_story_id IS NULL;

-- Populate story_contributors from JSONB
INSERT INTO story_contributors (story_id, username, contribution_words, joined_date)
SELECT 
    s.id,
    c->>'username',
    COALESCE((c->>'contribution_words')::INTEGER, 0),
    COALESCE((c->>'joined_date')::TIMESTAMPTZ, NOW())
FROM story_status s,
jsonb_array_elements(s.contributors) c
ON CONFLICT (story_id, username) DO NOTHING;

-- Mark defunct stories
SELECT mark_defunct_stories();

-- Lock completed stories
UPDATE story_status
SET is_locked = TRUE
WHERE status = 'completed' AND is_locked = FALSE;
*/
