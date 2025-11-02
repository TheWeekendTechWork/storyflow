# StoryFlow — MVP Development Checklist

**Last Updated**: November 2, 2025  
**Target Launch**: January 14, 2026  
**Current Phase**: Core Feature Implementation (Week 3-4)

---

## 📊 Project Status Overview

### Overall Progress: ~65% Complete

- ✅ **Authentication & User Management**: 95% complete
- ✅ **Database Schema**: 90% complete
- ✅ **Story CRUD Operations**: 85% complete
- ✅ **Frontend UI/UX**: 80% complete
- ⚠️ **Reader Features**: 70% complete (bookmarks partially implemented)
- ⚠️ **Search & Discovery**: 30% complete
- ❌ **Analytics Dashboard**: 50% complete (backend only)
- ❌ **Testing**: 40% complete

---

## ✅ Completed Features

### 🔐 Authentication System

- [x] User registration with email/username/password
- [x] User login with JWT token generation
- [x] Password hashing (bcrypt)
- [x] Auth middleware for protected routes (`requireAuth`, `optionalAuth`)
- [x] Get current user endpoint (`GET /api/auth/me`)
- [x] Profile update endpoint (`PUT /api/auth/profile`)
- [x] Logout endpoint (client-side token removal)
- [x] Frontend auth store (Pinia) with persistent state
- [x] Login/Register views with validation
- [x] Auth route guards (requiresAuth meta)

### 📚 Story Management

- [x] Create new root story (`POST /api/stories`)
- [x] Get story by ID (`GET /api/stories/:id`)
- [x] List stories with pagination (`GET /api/stories`)
- [x] Save draft endpoint (`POST /api/stories/:flowId/draft`)
- [x] Publish story endpoint (`POST /api/stories/:flowId/publish`)
- [x] Word count validation (1,000-5,000 words per node)
- [x] Story status management (draft, in_progress, completed, cancelled, defunct)
- [x] Delete story endpoint (`DELETE /api/stories/:id`)
- [x] Check edit permissions (`GET /api/stories/:flowId/can-edit`)
- [x] Legacy submit-story endpoint (`POST /api/submit-story`)

### 🌳 Branching System

- [x] Create branch from parent story (`POST /api/stories/:id/branch`)
- [x] Get story branches (`GET /api/stories/:id/branches`)
- [x] Get full story tree (`GET /api/stories/:id/tree`)
- [x] Promote branch to root story (`POST /api/stories/:id/promote`)
- [x] Branch count tracking in parent stories
- [x] Parent-child relationship tracking
- [x] Root story reference for all branches
- [x] Frontend branch visualization view
- [x] Recursive tree rendering component

### 👥 Contributors & Collaboration

- [x] Story contributors table schema
- [x] Multi-contributor tracking with word counts
- [x] Get story contributors (`GET /api/stories/:id/contributors`)
- [x] Add contributor to story (`POST /api/stories/:id/contributors`)
- [x] Contributors JSON field in story_status (legacy support)
- [x] Cancellation voting system (`POST /api/stories/:id/cancel-vote`)
- [x] Contributor stats endpoint (`GET /api/contributors/stats`)

### 🗄️ Database Schema

- [x] Users table with authentication fields
- [x] Story_status table (core story metadata)
- [x] Story_contributors table (junction table)
- [x] Story_branches table (branch relationships)
- [x] Story_cancellation_votes table
- [x] Flow_metadata table (legacy compatibility)
- [x] Leaderboards table (cached metrics)
- [x] Comprehensive indexes for performance
- [x] Database views for common queries
- [x] SQLite and Supabase/Postgres dual support
- [x] Foreign key constraints and cascading deletes

### 💾 Storage & Data Management

- [x] Cloud R2 (S3-compatible) integration
- [x] Gzip compression for story content
- [x] Content location tracking (R2 object keys)
- [x] Storage service abstraction layer
- [x] Signed URL generation for secure content access
- [x] Local SQLite for development
- [x] Supabase/Postgres support for production

### 🎨 Frontend UI/UX

- [x] Dark solarized theme with design tokens
- [x] Typewriter typography (Courier Prime font)
- [x] Translucent/glassy navbar component
- [x] Animated VIBGYOR logo
- [x] Dashboard view with KPI cards
- [x] Story editor view with markdown support
- [x] Reader view with story selection
- [x] Branch visualization view
- [x] Login/Register views
- [x] Responsive Bulma layout
- [x] Toast notifications component
- [x] Confirm modal component
- [x] Loading states and error handling
- [x] Vue Router navigation
- [x] Pinia state management

### 📊 Dashboard & Analytics (Partial)

- [x] Dashboard summary endpoint (`GET /api/dashboard/summary`)
- [x] Global stats (published, completed, total words, active users)
- [x] Story status counts endpoint (`GET /api/story-status/counts`)
- [x] Get stories by status (`GET /api/story-status/:status`)
- [x] Top KPI bar component (frontend)
- [x] Leaderboard component (frontend)
- [x] Mini tabs for status filtering (frontend)

### 🔧 Infrastructure & DevOps

- [x] Express.js backend server
- [x] Vue 3 + Vite frontend build
- [x] Environment variable configuration
- [x] CORS middleware for development
- [x] Health check endpoint (`GET /api/health`)
- [x] Database abstraction service
- [x] Storage abstraction service
- [x] Playwright E2E test setup
- [x] Test scripts and configuration
- [x] Package.json scripts for dev/build
- [x] Render.yaml deployment config
- [x] CI/CD preparation (GitHub Actions ready)

---

## ⚠️ In Progress / Partially Complete

### 📖 Reader Experience (70%)

- [x] Story selection interface
- [x] Search/filter published stories
- [x] Reading view with formatted content
- [x] Minimal/distraction-free mode toggle
- [x] Word count and contributor display
- [x] Frontend bookmark state (local)
- [ ] **Backend bookmark endpoints** (`POST /api/bookmarks`, `GET /api/bookmarks/:userId`)
- [ ] **Backend reading progress endpoints** (`POST /api/reading-progress`, `GET /api/reading-progress/:userId/:storyId`)
- [ ] **Database tables**: `bookmarks`, `reading_progress`
- [ ] Server-side bookmark sync
- [ ] Progress bar with server sync
- [ ] Bookmark persistence across sessions

### 🔍 Search & Discovery (30%)

- [x] Frontend story search/filter (client-side)
- [ ] **Backend search endpoint** (`GET /api/search?q=...`)
- [ ] Autocomplete/typeahead for story titles
- [ ] Full-text search on story excerpts
- [ ] Tag/genre filtering
- [ ] Postgres full-text search (GIN indexes)
- [ ] Search result ranking
- [ ] Recent/trending stories

### 🏆 Leaderboards (50%)

- [x] Leaderboards table schema
- [x] Frontend leaderboard component
- [x] Frontend top 5/10/20/40 selector
- [ ] **Backend leaderboard endpoint** (`GET /api/leaderboard?mode=words|contributors&limit=5|10|20|40`)
- [ ] Top stories by total words (root + branches)
- [ ] Top stories by unique contributors
- [ ] Leaderboard caching strategy
- [ ] Automatic cache refresh on publish/branch

### 📊 User Analytics (40%)

- [x] Contributor stats calculation
- [ ] **Per-user stats endpoint** (`GET /api/user/:id/stats`)
- [ ] Stories published by user
- [ ] Stories contributed by user
- [ ] Total words by user
- [ ] Writing streak calculation
- [ ] Words-per-month chart data
- [ ] User dashboard view (frontend)
- [ ] User-specific KPI boxes

### 🏷️ Tags & Genres (0%)

- [ ] **story_tags table** in database
- [ ] Tag CRUD endpoints
- [ ] Free-tag input with autocomplete
- [ ] Tag suggestions from existing tags
- [ ] Filter stories by tags/genres
- [ ] Popular tags display

---

## ❌ Not Started / Pending

### 🎯 Core MVP Features

#### Pick & Branch Workflow

- [ ] **"Pick Story" endpoint** (`POST /api/stories/:id/pick`)
  - Auto-create child branch when user picks in-progress story
  - Return new branch ID for immediate editing
  - Update parent's `last_picked_at` timestamp
- [ ] **Frontend "Pick Story" button** in reader view
- [ ] **Story picking modal/confirmation**
- [ ] Redirect to editor with new branch after pick

#### Story Completion (50k Words Rule)

- [ ] Detect when a single path reaches 50,000 cumulative words
- [ ] Auto-mark story as "Completed" status
- [ ] Lock completed stories (prevent further edits)
- [ ] Completion notification/celebration UI
- [ ] Path word calculation endpoint

#### Defunct Story Management

- [ ] Scheduled job to mark stories defunct (3 months inactive)
- [ ] Maintenance endpoint (`POST /api/maintenance/mark-defunct`) — partially exists
- [ ] UI indicator for defunct stories
- [ ] Admin/user revival workflow

### 🗂️ Database Schema Gaps

- [ ] **bookmarks table** (user_id, story_id, position_percentage, created_at)
- [ ] **reading_progress table** (user_id, story_id, last_position, last_read_at)
- [ ] **story_tags table** (story_id, tag)
- [ ] **leaderboard_cache table** (optimization for leaderboard queries)
- [ ] Add indexes for bookmark/progress queries
- [ ] Migration scripts for new tables

### 🔎 Search & Discovery

- [ ] Backend full-text search implementation
- [ ] Search autocomplete endpoint
- [ ] Postgres GIN indexes on title/excerpt
- [ ] Search by author/contributor
- [ ] Filter by date range
- [ ] Sort by relevance/recent/popular

### 📈 Analytics & Insights

- [ ] User profile page
- [ ] User stats dashboard
- [ ] Writing streak tracker
- [ ] Words-per-month chart (Chart.js/D3)
- [ ] Activity heatmap
- [ ] Contribution timeline
- [ ] Personal leaderboard ranking

### 🧪 Testing & QA

- [ ] Unit tests for auth service
- [ ] Unit tests for database operations
- [ ] Unit tests for word count validation
- [ ] Integration tests for story lifecycle
- [ ] E2E tests for complete user flows
- [ ] E2E test for pick → branch → publish flow
- [ ] E2E test for bookmark & reading progress
- [ ] Load testing for leaderboard queries
- [ ] Performance benchmarks
- [ ] Error handling test coverage

### 🔒 Security & Validation

- [ ] Rate limiting on auth endpoints
- [ ] Brute-force protection
- [ ] Input sanitization middleware
- [ ] XSS prevention for markdown rendering
- [ ] CSRF tokens for write operations
- [ ] Content-Security-Policy headers
- [ ] SQL injection protection audit
- [ ] Secure session management
- [ ] Password strength requirements
- [ ] Email verification (optional)

### 🎨 UI/UX Polish

- [ ] Loading skeletons for async content
- [ ] Improved error messages
- [ ] Form validation feedback
- [ ] Accessibility improvements (ARIA labels)
- [ ] Keyboard navigation support
- [ ] Mobile responsive refinements
- [ ] Dark mode toggle (currently always dark)
- [ ] User avatar upload
- [ ] Profile customization

### 📱 Reader Enhancements

- [ ] Reading progress bar (visual indicator)
- [ ] Bookmark quick-add button
- [ ] Reading history
- [ ] Font size adjustment
- [ ] Line spacing controls
- [ ] Export story (PDF/Markdown/EPUB)
- [ ] Print-friendly view
- [ ] Share story link
- [ ] Reading time estimate

### 🌐 Deployment & Infrastructure

- [ ] Production database setup (Supabase/Neon)
- [ ] R2 bucket configuration
- [ ] Environment variable management
- [ ] GitHub Actions CI/CD pipeline
- [ ] Automated deployment to Render.com
- [ ] Database backup strategy
- [ ] R2 object lifecycle policies
- [ ] Monitoring & logging setup
- [ ] Error tracking (Sentry/similar)
- [ ] Performance monitoring

---

## 📋 Acceptance Criteria Checklist

Based on PROJECT_DESCRIPTION.md requirements:

### MVP Must-Haves

- [x] ✅ **User can register and login via email/password**
- [x] ✅ **User can create a new root story (draft), edit, and save drafts**
- [ ] ⚠️ **User can pick an in-progress story and produce an automatic child branch** (endpoint missing)
- [x] ✅ **Publish button behaves per word-count rules; server validates thresholds**
- [ ] ⚠️ **Leaderboard displays top stories (by total words and unique contributors)** (frontend exists, backend endpoint missing)
- [x] ✅ **Reader shows full story content (via signed R2 URL)**
- [ ] ❌ **Progress bar and synced bookmarks** (frontend partial, backend missing)
- [x] ⚠️ **Dashboard stat boxes reflect accurate counts** (global stats work, user-specific missing)

### Critical Gaps for MVP Launch

1. **Pick Story Endpoint** — Core branching workflow blocker
2. **Leaderboard Backend API** — Required for discovery & engagement
3. **Bookmark/Progress Persistence** — Required for reader experience
4. **User Stats Endpoint** — Required for personalized dashboard
5. **Search Endpoint** — Required for story discovery
6. **Story Completion Detection** — Required for 50k word rule
7. **E2E Testing** — Required for launch confidence

---

## 🗓️ Revised Timeline

### Week 3-4 (Current: Nov 11-24)

- [ ] Implement "Pick Story" endpoint + frontend flow
- [ ] Complete bookmark/reading progress backend + DB schema
- [ ] Build leaderboard backend API
- [ ] Add user stats endpoint

### Week 5-6 (Nov 25 - Dec 8)

- [ ] Complete search/autocomplete backend
- [ ] Implement story completion detection (50k rule)
- [ ] Polish reader UI (progress bar, bookmarks)
- [ ] User profile page + analytics

### Week 7-8 (Dec 9-22)

- [ ] Tags/genres system
- [ ] E2E test suite (critical flows)
- [ ] Security hardening & rate limiting
- [ ] Performance optimization

### Week 9-10 (Dec 23 - Jan 5)

- [ ] Deploy to production (Render + Supabase + R2)
- [ ] Monitoring & error tracking setup
- [ ] Load testing & bug fixes
- [ ] Documentation updates

### Final Week (Jan 6-13)

- [ ] QA & manual testing
- [ ] Final polish & accessibility
- [ ] Backup verification
- [ ] Soft launch prep

### Launch: January 14, 2026 🚀

---

## 🚨 High-Priority Action Items

### This Week

1. **Implement "Pick Story" endpoint** — Unblock core branching workflow
2. **Add bookmark + reading_progress tables** — Required for reader MVP
3. **Build leaderboard API endpoint** — Required for discovery
4. **Create user stats endpoint** — Required for personalized dashboard

### Next Week

5. **Implement search/autocomplete** — Improve discovery UX
6. **Add story completion detection** — Enforce 50k word rule
7. **Write E2E tests for critical flows** — De-risk launch

---

## 📝 Notes & Recommendations

### Technical Debt

- **Dual schema support (SQLite + Supabase)**: Consider consolidating after deployment to reduce maintenance burden
- **Legacy flow_metadata table**: Migrate data to story_status and deprecate
- **Contributors JSON field**: Already migrated to story_contributors table; remove JSON field post-migration
- **Word count calculation**: Centralize logic to avoid inconsistencies across endpoints

### Performance Considerations

- **Leaderboard caching**: Implement Redis or in-memory cache for top-N queries
- **Full-text search**: Use Postgres GIN indexes initially; consider Typesense/Elastic if usage grows
- **R2 signed URLs**: Set appropriate expiration times (1-24 hours)
- **Database indexes**: Already comprehensive; monitor slow queries in production

### Security Reminders

- **Rate limiting**: Add before launch (express-rate-limit)
- **Input sanitization**: Validate all user inputs, especially markdown content
- **Password policy**: Enforce minimum length (8+ chars) and complexity
- **Session management**: Use HttpOnly cookies for JWT; short expiration times

### UX Improvements

- **Onboarding flow**: Add first-time user tutorial/walkthrough
- **Empty states**: Improve messaging when no stories exist
- **Error messages**: Make user-facing errors more helpful
- **Loading states**: Add skeleton loaders for better perceived performance

---

## 📚 Reference Links

- [PROJECT_DESCRIPTION.md](./PROJECT_DESCRIPTION.md) — Full MVP specification
- [README.md](./README.md) — Setup & development guide
- [.github/copilot-instructions.md](./.github/copilot-instructions.md) — AI assistant guidelines

---

**Status Key:**

- ✅ **Complete** — Feature fully implemented and tested
- ⚠️ **Partial** — Feature partially implemented, needs completion
- ❌ **Not Started** — Feature not yet implemented
- 🚧 **Blocked** — Feature blocked by dependencies

---

_Last reviewed: November 2, 2025 by AI Assistant_
