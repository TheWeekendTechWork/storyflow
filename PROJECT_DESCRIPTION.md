# StoryFlow — Project Description (MVP)

## Short Summary

StoryFlow is a collaborative story-writing web app (Vue + Bulma front-end, Express.js back-end) that enables users to create root stories and branch them like a tree. Users can draft, publish, pick an in-progress story and create child branches; leaderboards, reader/bookmarking and writing analytics complete the MVP. The UX uses a dark solarized theme and a typewriter font across the UI.

## Goals

- Ship an MVP that enables registration, writing (new root story or pick & branch), publish workflow, leaderboards and a distraction-free reader with bookmark & progress sync.
- Keep the architecture simple, maintainable, and cost-efficient for a solo developer using AI-assisted coding tools.
- Provide a foundation that supports branching-as-tree and future features (moderation, search time filters, social, exports).

## MVP Scope (Must-Haves)

1. **Authentication**: Email-based auth (email + display name + password) and session management.
2. **Story Creation**: Create / pick / write stories with automatic child-branch creation when picking an in-progress story.
3. **Publishing**: Publish workflow with publish-button rules (enable at 1,000–5,000 words); story lifecycle (draft, published/in-progress, completed, cancelled, defunct).
4. **Leaderboards**: Global leaderboards showing top stories by total words (root + branches) and by unique contributors (root + branches).
5. **Reader**: Distraction-free reading, progress bar, and server-side synced bookmarks & reading progress for registered users.
6. **Analytics**: Dashboard boxes (published stories, completed stories, total words, active users) and per-user boxes for logged-in users (stories published, stories contributed, total words, writing streak).

## Key Business Rules / Canonical Transitions

### Publish Rule (Per-Node)

Every time any user writes or publishes a node (new root or any branch), the node's content must be between **1,000 and 5,000 words** to be eligible for publishing. The server enforces this on `POST /api/stories/:id/publish`.

### Post-Publish Additions

After a node is published, subsequent additions by other users must themselves satisfy the 1,000–5,000 words rule for their own node (i.e., every publishable node — whether root or branch — must obey the same threshold).

### Completion Rule (Single Path)

A story is marked **Completed** when a single path (a linear chain of nodes: Root → Branch-A → Branch-B → ...) accumulates **50,000 cumulative words**. The 50,000 threshold applies only to a single path, not to the sum of all branches.

### Story Statuses

| Status                    | Description                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| **Draft**                 | Editable by author, saved but unpublished                                                      |
| **Published/In-progress** | Published and available for other users to pick (nodes must have 1,000–5,000 words to publish) |
| **Completed**             | Reached 50,000 words on a single path                                                          |
| **Cancelled**             | Intentionally cancelled before publishing (or deleted draft)                                   |
| **Defunct**               | An in-progress node with no picks for 3 months                                                 |

### Word Counting

Word counts are computed by splitting on whitespace and trimming punctuation/special characters from tokens before counting.

### Branching & Editing Policy

- When a user picks an in-progress node, a child branch is automatically created
- No merging in v1; branches are independent nodes with explicit parent/child relationships
- Editing is single-writer-per-branch
- Multiple users may create parallel child branches from the same parent

## Data Model (High Level)

**Database**: PostgreSQL (Neon / Supabase) for relational data  
**Storage**: Cloudflare R2 for story text blobs in compressed lossless format; `content_location` in DB points to the R2 object key

### Tables

#### users

- `id`, `email`, `display_name`, `password_hash`, `created_at`, `last_login`

#### stories

- `id`, `root_id` (self), `parent_id` (nullable), `title`, `excerpt`, `content_location` (R2 key)
- `word_count`, `status` (draft|in_progress|completed|cancelled|defunct)
- `created_by` (user_id), `created_at`, `updated_at`, `published_at`, `last_picked_at`

#### contributions

- `id`, `story_id`, `contributor_id`, `words_added`, `created_at`, `change_summary`
- Records contributions for metrics

#### story_tags

- `id`, `story_id`, `tag` (free tags)

#### bookmarks

- `id`, `user_id`, `story_id`, `position_percentage`, `created_at`

#### reading_progress

- `id`, `user_id`, `story_id`, `last_position`, `last_read_at`

#### leaderboard_cache

- Precomputed metrics for fast leaderboard queries
- `root_id`, `total_words`, `unique_contributors`, `last_update`

## API Endpoints (High-Level)

### Authentication

- `POST /api/auth/register` — Register (email, display_name, password)
- `POST /api/auth/login` — Login (return JWT/session)

### Stories

- `GET /api/stories` — List stories (filters, pagination)
- `GET /api/stories/:id` — Read story meta (fetch content via signed R2 URL)
- `POST /api/stories` — Create new root story (draft)
- `POST /api/stories/:id/pick` — Pick a story → create child branch and return its id
- `PUT /api/stories/:id` — Save/update story node (draft/auto-save)
- `POST /api/stories/:id/publish` — Attempt publish (server validates word count)

### Discovery & Analytics

- `GET /api/leaderboard?mode=words|contributors&limit=5|10|20|40` — Leaderboard
- `GET /api/branching/:root_id` — Return tree structure for branching view
- `GET /api/search?q=...` — Autocomplete / quick search (returns top matches for dropdown)

### User Features

- `POST /api/bookmarks` — Add/update bookmark
- `GET /api/user/:id/stats` — User-specific stats (for dashboard boxes)

**Security**: Protect write endpoints with authenticated JWT sessions; rate-limit public endpoints.

## Frontend: Pages & Key UI Behavior

### Global Navbar

- **Left**: "StoryFlow" title
- **Right (Anonymous)**: Read Stories | Login / Register
- **Right (Logged-in)**: Write Story, Read Story, Story Branching, Profile (expand → About, Logout)

### Home / Dashboard (Anonymous)

- **Top Row**: 4 stat boxes
  - Published stories
  - Completed stories
  - Total words
  - Active users
- **Main Content**: Horizontal layout (75% / 25%)
  - **Leaderboard (75%)**: Top 5/10/20/40 selectable; filter by total-words or unique-contributors
  - **Side Section (25%)**: Dropdown to pick status (drafts, in-progress, completed, defunct, cancelled); lists top 10

### Dashboard (Logged-in)

- Same first 4 boxes + **second row** of user-specific boxes:
  - Stories published by user
  - Stories contributed by user
  - Total words by user
  - Writing streak
- **Chart**: Bar chart of words-per-month (user-specific)

### Write Story Page

- **Markdown Editor**: Full-screen text area
- **Formatting Toolbar**: Appears when focused
- **Features**: Autosave enabled, word tracker visible
- **Publish Button**: Appears at ≥1000 words, disappears at >5000
- **Pick Story Mode**: Old story preview shows collapsed by default with "expand" toggle; new content added in child node editor

### Read View Page

- **Top Section**: Top 5 leaderboard cards
- **Bottom Section**: Top 10 recently added stories
- **Search Bar**: Above both sections with genre filter dropdown
- **Reading Experience**: Single path (Root → Branch-A → Branch-B → ...) presented for reading
- **Metrics**: Story card shows Total Words and Contributors for the selected path
- **Path Selection**: Primary path by default (longest path; tie-breaker — most recently active)
- **Branching Control**: "View Branches" link to open branching page for alternate paths

### Branching Page

- **Search**: Find stories with at least one branch
- **Visualization**: Tree/flowchart where each node is clickable
- **Node Info**: Title, created by, words
- **Action**: Clicking a node opens that node's single path in reader mode

## Design System

- **Color Palette**: Dark solarized theme
- **Typography**: Typewriter font (Courier Prime or IBM Plex Mono recommended)
- **CSS Framework**: Bulma components with Tailwind-like utility classes where needed
- **Navbar**: Translucent style

## Editor & Versioning

### Editor

- **Type**: Markdown editor (client-side)
- **Components**: SimpleMDE or ToastUI Markdown for Vue integration
- **Media**: No images/media in v1

### Autosave

- Every 3-5 seconds after last keystroke
- Save to server as draft

### Versioning (Future-Ready)

**Proposal**: Store periodic snapshots in `contributions` or `versions` table

**Strategy Options**:

1. **Lightweight**: Store diffs or snapshots on manual "save as version" — keep last 50 versions per node
2. **Practical**: Autosave creates new version only with significant delta (>200 characters); limit to 50 versions or 6 months

## Search & Tags

### Autocomplete Search

- Basic prefix-match on story title/tags
- Full-text search on excerpt
- **Implementation**: Postgres full-text (GIN indexes) first
- **Future**: Add Typesense/Elastic if search demand grows

### Tags/Genres

- Free tag model (user-supplied)
- UI suggestions as user types (autocomplete from existing tags)

## Leaderboards & Caching

### Metrics

#### Top Contributors

Computed as total words authored by a user across the entire platform (sum of `words_added` in contributions). Ranks users by total words contributed (global, all-time for MVP).

#### Active User (Dashboard Stat)

For MVP, an "Active User" is a user with an active session / recent activity. Count users who performed any authenticated action or had an authenticated session within the last 15 minutes (configurable).

#### Side Section Top 10 (Status Dropdown)

When a status (e.g., In Progress) is selected, show the 10 most recently added/updated stories in that status (recent activity first).

### Caching & Performance

- Leaderboards and heavy aggregations should be cached
- **MVP**: Compute on-demand and cache in-memory for 5–15 minutes, or update `leaderboard_cache` record on publish/branch events
- **Scale**: Run incremental background jobs to keep aggregate metrics fresh

## Infrastructure & Deployment

### Stack

- **Backend**: Node.js + Express
- **Frontend**: Vue 3 + Bulma
  - vue-router for navigation
  - pinia for state management
- **Database**: PostgreSQL (Neon / Supabase)
- **Object Storage**: Cloudflare R2 for compressed story content (gzip/deflate)
  - Store signed URLs for read access
- **Hosting**: Render.com for services
- **CI/CD**: GitHub Actions for deployments

### Development

- **Branches**: feature/\* branches
- **Workflow**: PR-based deployments
- **Environments**: Dev / Staging / Production

## Analytics & Metrics

### MVP Metrics

- 4 dashboard boxes (published stories, completed stories, total words, active users)
- Per-user metrics (stories published/contributed, total words, writing streak)
- Words-per-month chart (user-specific)

### Future Analytics

- DAU/MAU
- Retention cohorts
- Contributor conversion (readers → contributors)
- Average words per session
- Average session length

## Security, Moderation & Compliance

### Authentication

- Hashed passwords (bcrypt/argon2)
- JWT for sessions or secure HttpOnly cookie sessions

### Security Measures

- Input sanitization before storing
- Maintain raw markdown, sanitize rendered HTML for reader previews
- Rate-limiting & brute-force protection on auth endpoints

### Moderation (Future)

- Flagged content workflow
- Moderator dashboard
- Notifications to contributors
- Profanity filter

## Acceptance Criteria (MVP)

- [x] User can register and login via email/password
- [x] User can create a new root story (draft), edit, and save drafts
- [x] User can pick an in-progress story and produce an automatic child branch
- [x] Publish button behaves per word-count rules; server validates thresholds
- [x] Leaderboard displays top stories (by total words and unique contributors), filterable by 5/10/20/40
- [x] Reader shows full story content (via signed R2 URL), progress bar, and synced bookmarks
- [x] Dashboard stat boxes reflect accurate counts for both anonymous and logged-in states

## Milestones & Timeline

**Target Launch**: January 14, 2026  
**Start Date**: November 2, 2025  
**Duration**: ~10–11 weeks

### Schedule

| Week           | Tasks                                                                |
| -------------- | -------------------------------------------------------------------- |
| **Week 0**     | Planning: finalize endpoints and DB schema                           |
| **Weeks 1–2**  | Auth flow + DB setup + CI/CD basics                                  |
| **Weeks 3–4**  | Stories API + R2 integration + basic storage (create/save/pick)      |
| **Weeks 5–6**  | Frontend pages (dashboard, write, read) + markdown editor + autosave |
| **Weeks 7–8**  | Leaderboard & analytics + reader bookmarks & progress syncing        |
| **Weeks 9–10** | Search autocomplete, branching visualization, polish, testing        |
| **Final Week** | QA, backups, deploy to production, monitor                           |

**Note**: Adjust pacing based on progress; split tasks into 3–5 day sprints.

## Testing & QA

### Unit Tests

- Critical server logic (publish validation, branching creation, word counts)

### Integration Tests

- Auth → create → pick → publish flow

### Manual Tests

- Editor autosave
- Reader progress

### Performance Tests

- Load test leaderboard queries on representative dataset

## Future Roadmap (Post-MVP)

1. **Moderation**: Dashboard & user reporting flow
2. **Enhanced Discovery**: Time-filtered & location-filtered leaderboards
3. **Collaboration**: Real-time collaborative editing (optional advanced feature)
4. **Export & Sharing**: PDF/Markdown/EPUB export, social sharing
5. **Search**: Rich search (Typesense/Elastic)
6. **Analytics**: Advanced analytics dashboard
7. **Monetization**: Subscriptions, featured stories, tipping

## Open Questions / Recommendations

### Versioning Retention

**Recommendation**: Start with lightweight snapshotting (keep last 50 autosave snapshots or 6 months of snapshots per story node). Revisit based on storage usage.

### Signed R2 URLs

Ensure signed URLs expire and are limited to read-only for public readers.

### Backups

Schedule nightly DB backups and periodic R2 object snapshots.

### Font Choice

**Recommendation**: Courier Prime as the typewriter-style font.

## Next Steps

1. **API Spec**: Generate structured API spec (OpenAPI/Swagger)
2. **Database**: Create ERD and sample SQL schema
3. **Boilerplate**: Starter Express + Vue boilerplate tuned to chosen stack

---

**Last Updated**: November 2, 2025  
**Version**: 2.0 (MVP Specification)
