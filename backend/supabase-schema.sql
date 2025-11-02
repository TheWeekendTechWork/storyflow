-- Create flow_metadata table in Supabase
CREATE TABLE IF NOT EXISTS flow_metadata (
    id BIGSERIAL PRIMARY KEY,
    username TEXT NOT NULL,
    title TEXT NOT NULL,
    total_words INTEGER NOT NULL,
    is_published INTEGER DEFAULT 0,
    flow_id TEXT UNIQUE NOT NULL,
    created_date TIMESTAMPTZ DEFAULT NOW(),
    last_edit_date TIMESTAMPTZ DEFAULT NOW()
);

-- Create leaderboards table
CREATE TABLE IF NOT EXISTS leaderboards (
    id BIGSERIAL PRIMARY KEY,
    username TEXT NOT NULL,
    total_words INTEGER DEFAULT 0,
    total_stories INTEGER DEFAULT 0,
    avg_words_per_story REAL DEFAULT 0,
    last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Create story_status table
CREATE TABLE IF NOT EXISTS story_status (
    id BIGSERIAL PRIMARY KEY,
    story_title TEXT NOT NULL,
    total_words INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'canceled', 'defunct')),
    last_updated_timestamp TIMESTAMPTZ DEFAULT NOW(),
    contributors JSONB NOT NULL DEFAULT '[]'::jsonb,
    flow_id TEXT UNIQUE,
    created_date TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_flow_id ON flow_metadata(flow_id);
CREATE INDEX IF NOT EXISTS idx_username ON flow_metadata(username);
CREATE INDEX IF NOT EXISTS idx_created_date ON flow_metadata(created_date DESC);
CREATE INDEX IF NOT EXISTS idx_is_published ON flow_metadata(is_published);
CREATE INDEX IF NOT EXISTS idx_story_status_flow_id ON story_status(flow_id);
CREATE INDEX IF NOT EXISTS idx_story_status_status ON story_status(status);
CREATE INDEX IF NOT EXISTS idx_leaderboards_username ON leaderboards(username);

-- Enable Row Level Security (RLS)
ALTER TABLE flow_metadata ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all users to read published stories
CREATE POLICY "Public stories are viewable by everyone"
ON flow_metadata FOR SELECT
USING (is_published = 1);

-- Policy: Allow all users to insert their own stories
CREATE POLICY "Users can insert their own stories"
ON flow_metadata FOR INSERT
WITH CHECK (true);

-- Policy: Users can update their own stories (optional - add auth later)
CREATE POLICY "Users can update their own stories"
ON flow_metadata FOR UPDATE
USING (true);

-- Policy: Users can delete their own stories (optional - add auth later)
CREATE POLICY "Users can delete their own stories"
ON flow_metadata FOR DELETE
USING (true);

-- Enable RLS for new tables
ALTER TABLE leaderboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_status ENABLE ROW LEVEL SECURITY;

-- Leaderboards policies
CREATE POLICY "Leaderboards are viewable by everyone"
ON leaderboards FOR SELECT
USING (true);

CREATE POLICY "Users can insert leaderboard entries"
ON leaderboards FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update their own leaderboard entries"
ON leaderboards FOR UPDATE
USING (true);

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

-- Create trigger to update last_edit_date automatically
CREATE OR REPLACE FUNCTION update_last_edit_date()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_edit_date = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_last_edit_date
BEFORE UPDATE ON flow_metadata
FOR EACH ROW
EXECUTE FUNCTION update_last_edit_date();
