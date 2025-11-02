# StoryFlow — Data Models & Relationships (v2.0)

_Last updated: November 2, 2025_  
_Schema Version: 2.0.0_

## Overview

This document describes the core database tables and their relationships for the StoryFlow application. The schema supports:

- User authentication with role-based permissions
- Story branching and collaboration
- Reader engagement (bookmarks, progress tracking)
- Analytics and metrics
- Discovery features (tags, leaderboards)

**Schema Files:**

- Current: `backend/schema-v2.sql`
- Migration: `backend/migrations/v1.2-to-v2.0-migration.sql`
- Legacy: `backend/schema.sql` (v1.2)

---

## Entity-Relationship Diagram (Textual)

```
users (ENHANCED)
  ├─< story_status (created_by, user_id)
  ├─< story_contributors (user_id)
  ├─< story_cancellation_votes (user_id)
  ├─< flow_metadata (user_id)
  ├─< leaderboards (user_id)
  ├─< bookmarks (user_id) [NEW]
  └─< reading_progress (user_id) [NEW]

story_status (ENHANCED)
  ├─< story_contributors (story_id)
  ├─< story_branches (parent_story_id, branch_story_id)
  ├─< story_cancellation_votes (story_id)
  ├─> flow_metadata (flow_id)
  ├─< story_tags (story_id) [NEW]
  ├─< story_metrics (story_id) [NEW]
  ├─< bookmarks (story_id) [NEW]
  └─< reading_progress (story_id) [NEW]

flow_metadata (ENHANCED)
  └─< story_status (flow_id)

story_contributors (ENHANCED)
  └─> leaderboards (username, user_id)

story_metrics [NEW]
  └─> story_status (story_id)

leaderboards (ENHANCED)
  └─> users (user_id)
```

---

## Table Definitions

### 1. users (Enhanced)

**Purpose:** Store user accounts with authentication and role-based permissions

- `id` (PK)
- `username` (unique, NOT NULL)
- `email` (unique, NOT NULL)
- `password_hash` (NOT NULL)
- `display_name`
- `avatar_url`
- `bio` 🆕 — User biography for profile page
- `role` 🆕 — ENUM('user', 'moderator', 'admin'), default: 'user'
- `created_at`, `last_login`
- `is_active` (BOOLEAN, default: 1)

**Changes in v2.0:**

- Added `bio` field for user profiles
- Added `role` field for permission management
- Added index on `role` for admin queries

---

### 2. flow_metadata (Enhanced)

**Purpose:** Metadata for story flows (groups of related story paths)

- `id` (PK)
- `flow_id` (unique, NOT NULL)
- `title` (NOT NULL)
- `created_by` (username, NOT NULL)
- `user_id` 🆕 (FK → users.id)
- `is_published` (BOOLEAN, default: 0)
- `total_words` (default: 0)
- `total_contributors` 🆕 (default: 0)
- `branch_count` 🆕 (default: 0)
- `created_date`, `last_edit_date`

**Changes in v2.0:**

- Added `user_id` for foreign key integrity
- Added `total_contributors` for dashboard metrics
- Added `branch_count` for flow statistics

---

### 3. story_status (Enhanced)

**Purpose:** Each story node (root or branch) with metadata and status tracking

- `id` (PK)
- `flow_id` (FK → flow_metadata.flow_id, NOT NULL)
- `story_title` (NOT NULL)
- `story_summary` 🆕 — Short description for previews
- `total_words` (NOT NULL, default: 0)
- `story_type` — ENUM('root', 'branch'), default: 'root'
- `parent_story_id` (FK → story_status.id, nullable)
- `root_story_id` (FK → story_status.id, nullable)
- `branch_point_word_count` (default: 0)
- `total_branches` 🆕 (default: 0)
- `status` — ENUM('draft', 'in_progress', 'completed', 'cancelled', 'defunct')
- `created_timestamp`, `last_updated_timestamp`, `completed_date`
- `created_by` (username, NOT NULL)
- `user_id` (FK → users.id)
- `is_locked` (BOOLEAN, default: 0)
- `compressed_location` — R2 storage key
- `story_branching_id`
- `popularity_score` 🆕 (REAL, default: 0.0)

**Changes in v2.0:**

- Added `story_summary` for better previews
- Added `popularity_score` for ranking and discovery
- Renamed `branch_count` to `total_branches`
- Added index on `popularity_score`

---

### 4. story_contributors (Enhanced)

**Purpose:** Junction table tracking user contributions to stories

- `id` (PK)
- `story_id` (FK → story_status.id, NOT NULL)
- `user_id` (FK → users.id)
- `username` (NOT NULL)
- `contribution_words` (default: 0)
- `is_primary_author` 🆕 (BOOLEAN, default: 0)
- `joined_date`, `last_contribution_date`

**Changes in v2.0:**

- Added `is_primary_author` to identify story creators
- Added index on `is_primary_author`

---

### 5. story_branches

**Purpose:** Define parent-child branching relationships

- `id` (PK)
- `parent_story_id` (FK → story_status.id, NOT NULL)
- `branch_story_id` (FK → story_status.id, NOT NULL)
- `created_by` (username, NOT NULL)
- `branch_point_word_count` (default: 0)
- `created_at`

**Constraint:** UNIQUE(parent_story_id, branch_story_id)

---

### 6. story_cancellation_votes (Enhanced)

**Purpose:** Track user votes for story cancellation

- `id` (PK)
- `story_id` (FK → story_status.id, NOT NULL)
- `user_id` 🆕 (FK → users.id)
- `username` (NOT NULL)
- `vote` — ENUM('cancel', 'continue'), NOT NULL
- `voted_at`

**Changes in v2.0:**

- Added `user_id` for foreign key integrity
- Changed unique constraint to user_id

---

### 7. leaderboards (Enhanced)

**Purpose:** Cached leaderboard rankings for performance

- `id` (PK)
- `username` (unique, NOT NULL)
- `user_id` 🆕 (FK → users.id)
- `total_words` (default: 0)
- `total_stories` (default: 0)
- `total_branches_created` 🆕 (default: 0)
- `avg_words_per_story` (REAL, default: 0)
- `ranking_position` 🆕
- `last_updated`

**Changes in v2.0:**

- Added `user_id`, `total_branches_created`, `ranking_position`
- Added indexes on new fields

---

### 8. bookmarks 🆕 (New in v2.0)

**Purpose:** Track user bookmarks for stories

- `id` (PK)
- `user_id` (FK → users.id, NOT NULL)
- `story_id` (FK → story_status.id, NOT NULL)
- `position_percentage` (REAL, default: 0.0)
- `created_at`

**Constraint:** UNIQUE(user_id, story_id)

---

### 9. reading_progress 🆕 (New in v2.0)

**Purpose:** Track reading progress and completion

- `id` (PK)
- `user_id` (FK → users.id, NOT NULL)
- `story_id` (FK → story_status.id, NOT NULL)
- `last_position` (INTEGER, default: 0)
- `last_read_at`
- `is_completed` (BOOLEAN, default: 0)

**Constraint:** UNIQUE(user_id, story_id)

---

### 10. story_tags 🆕 (New in v2.0)

**Purpose:** Free-form tags for story categorization

- `id` (PK)
- `story_id` (FK → story_status.id, NOT NULL)
- `tag` (NOT NULL)
- `created_at`

**Constraint:** UNIQUE(story_id, tag)

---

### 11. story_metrics 🆕 (New in v2.0)

**Purpose:** Aggregated analytics for each story

- `id` (PK)
- `story_id` (FK → story_status.id, unique, NOT NULL)
- `reads` (INTEGER, default: 0)
- `likes` (INTEGER, default: 0)
- `forks` (INTEGER, default: 0)
- `comments` (INTEGER, default: 0)
- `avg_read_time` (REAL, default: 0.0)
- `unique_readers` (INTEGER, default: 0)
- `last_metric_update`

---

## Database Views

### root_stories_view (Enhanced)

Combines root story data with contributor counts and metrics

### trending_stories_view 🆕

Stories with recent activity (last 30 days), ordered by popularity

### user_contribution_summary 🆕

Aggregated contribution stats per user

### defunct_stories_view

Stories inactive for 3+ months

### popular_tags_view 🆕

Most used tags with story counts

---

## Migration Guide

**To upgrade from v1.2 to v2.0:**

1. Backup your database
2. Run `backend/migrations/v1.2-to-v2.0-migration.sql`
3. Verify data integrity
4. Update application code

**Key Changes:**

- 4 new tables
- 6 enhanced tables
- 3 new views
- 15+ new indexes

---

**Key Changes:**

- 4 new tables
- 6 enhanced tables
- 3 new views
- 15+ new indexes

---

## Reference

**Schema Files:**

- Current: [`backend/schema-v2.sql`](./backend/schema-v2.sql)
- Migration: [`backend/migrations/v1.2-to-v2.0-migration.sql`](./backend/migrations/v1.2-to-v2.0-migration.sql)
- Legacy: [`backend/schema.sql`](./backend/schema.sql) (v1.2)

**Related Documentation:**

- [PROJECT_DESCRIPTION.md](./PROJECT_DESCRIPTION.md) — Full MVP specification
- [TODO.md](./TODO.md) — Development checklist
- [README.md](./README.md) — Setup guide

---

## Notes

- **Foreign keys**: All major relationships are enforced via foreign keys (where supported).
- **Branching**: Each story node can have multiple branches (children) and a single parent; root stories have `parent_story_id` as NULL.
- **Contributors**: Many-to-many between users and stories, tracked via `story_contributors`.
- **Leaderboards**: Aggregated from `story_contributors` for fast queries.
- **Bookmarks/Progress/Tags**: Tables are planned and described in the schema, but not yet fully implemented in code.

---

For full schema details, see [`backend/schema.sql`](./backend/schema.sql).
