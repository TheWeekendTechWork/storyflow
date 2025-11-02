-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT 1,
  CONSTRAINT username_length CHECK (length(username) >= 3 AND length(username) <= 30),
  CONSTRAINT email_format CHECK (email LIKE '%@%.%')
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Update story_status to reference users table
-- Add user_id column for future use (keeping created_by for backward compatibility)
ALTER TABLE story_status ADD COLUMN user_id INTEGER REFERENCES users(id);

-- Update story_contributors to reference users table
ALTER TABLE story_contributors ADD COLUMN user_id INTEGER REFERENCES users(id);
