/**
 * StoryFlow Dashboard TypeScript Type Definitions
 */

// ==================== Domain Models ====================

/**
 * User entity - represents a story contributor
 */
export interface User {
  id: number;
  name: string;
  handle?: string;
  avatar_url?: string;
  created_at?: string;
  total_words?: number;
  pct_of_target?: number;
}

/**
 * Text/Story entity - represents a collaborative story
 */
export interface Text {
  id: number;
  title: string;
  body?: string;
  words_count: number;
  status: TextStatus;
  project_id?: number;
  created_at: string;
  updated_at: string;
  excerpt?: string;
  contributors?: Contributor[];
}

/**
 * Text status enum
 */
export type TextStatus =
  | "draft"
  | "in_progress"
  | "completed"
  | "defunct"
  | "cancelled";

/**
 * Story type for branching feature
 */
export type StoryType = "root" | "branch";

/**
 * Story entity with branching support
 */
export interface Story {
  id: number;
  flow_id: string;
  story_title: string;
  story_type: StoryType;
  parent_story_id?: number;
  root_story_id?: number;
  branch_point_word_count?: number;
  total_words: number;
  status: TextStatus;
  created_by: string;
  created_date: string;
  last_updated_timestamp: string;
  completed_date?: string;
  is_locked: boolean;
  branch_count: number;
  contributors: StoryContributor[];
}

/**
 * Story contributor with contribution tracking
 */
export interface StoryContributor {
  username: string;
  contribution_words?: number;
  joined_date?: string;
  last_contribution_date?: string;
}

/**
 * Story tree node for visualization
 */
export interface StoryTree extends Story {
  branches: StoryTree[];
}

/**
 * Cancellation vote
 */
export interface CancellationVote {
  username: string;
  vote: "cancel" | "continue";
  voted_at: string;
}

/**
 * Contribution entity - tracks user contributions to texts
 */
export interface Contribution {
  id: number;
  text_id: number;
  user_id: number;
  words_contributed: number;
  role: ContributionRole;
  created_at: string;
}

/**
 * Contribution role enum
 */
export type ContributionRole = "author" | "editor" | "reviewer";

/**
 * Contributor - User with contribution info for a specific text
 */
export interface Contributor {
  user_id: number;
  name: string;
  avatar?: string;
  words: number;
  pct_of_text?: number;
}

/**
 * Project entity - optional grouping for texts
 */
export interface Project {
  id: number;
  name: string;
  target_words: number;
}

// ==================== Dashboard UI Models ====================

/**
 * Leaderboard entry - User with progress metrics
 */
export interface LeaderboardEntry extends User {
  total_words: number;
  pct_of_target: number;
  status: StatusBand;
  active_texts_count?: number;
  last_7_day_words?: number;
}

/**
 * Status band classification
 */
export type StatusBand = "ahead" | "on-track" | "at-risk" | "behind";

/**
 * KPI (Key Performance Indicator) card data
 */
export interface KPICard {
  label: string;
  value: string | number;
  subtitle?: string;
  color: string;
  icon?: string;
}

/**
 * Summary statistics
 */
export interface Summary {
  project: Project;
  total_words: number;
  pct_of_target: number;
  top_users: LeaderboardEntry[];
  active_texts_count?: number;
  total_contributors?: number;
  total_stories?: number;
  completion_percentage?: number;
}

/**
 * Text row for mini tabs display
 */
export interface TextRow extends Text {
  pct_of_target: number;
  contributors: Contributor[];
  expanded?: boolean;
}

// ==================== API Response Types ====================

/**
 * API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Leaderboard API response
 */
export interface LeaderboardResponse {
  users: LeaderboardEntry[];
  total_count: number;
  page?: number;
  limit?: number;
}

/**
 * Texts API response
 */
export interface TextsResponse {
  texts: TextRow[];
  total_count: number;
  status?: TextStatus;
}

/**
 * Summary API response
 */
export interface SummaryResponse extends Summary {}

// ==================== Filter & Query Types ====================

/**
 * Dashboard filters
 */
export interface DashboardFilters {
  project_id?: number;
  status?: TextStatus;
  date_range?: DateRange;
  user_id?: number;
}

/**
 * Date range filter
 */
export interface DateRange {
  start: string;
  end: string;
}

/**
 * Leaderboard query parameters
 */
export interface LeaderboardQuery {
  limit?: number;
  offset?: number;
  min_words?: number;
  only_active?: boolean;
  sort?: "total_words" | "pct_of_target" | "last_updated";
  order?: "asc" | "desc";
}

/**
 * Texts query parameters
 */
export interface TextsQuery {
  status?: TextStatus;
  limit?: number;
  offset?: number;
  project_id?: number;
  user_id?: number;
}

// ==================== Component Props Types ====================

/**
 * TopKPIBar component props
 */
export interface TopKPIBarProps {
  summary: Summary;
  loading?: boolean;
}

/**
 * Leaderboard component props
 */
export interface LeaderboardProps {
  entries: LeaderboardEntry[];
  loading?: boolean;
  onUserClick?: (user: LeaderboardEntry) => void;
}

/**
 * MiniTabs component props
 */
export interface MiniTabsProps {
  activeTab?: TextStatus;
  onTabChange?: (tab: TextStatus) => void;
}

/**
 * TextRow component props
 */
export interface TextRowProps {
  text: TextRow;
  expanded?: boolean;
  onToggle?: () => void;
  onClick?: (text: TextRow) => void;
}

// ==================== Utility Types ====================

/**
 * Status badge configuration
 */
export interface StatusBadgeConfig {
  label: string;
  color: string;
  cssClass: string;
}

/**
 * Progress bar props
 */
export interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  showLabel?: boolean;
  size?: "small" | "medium" | "large";
}

/**
 * Avatar props
 */
export interface AvatarProps {
  src?: string;
  alt: string;
  size?: "small" | "medium" | "large";
  fallback?: string;
}

// ==================== Helper Type Guards ====================

/**
 * Check if status is valid
 */
export function isValidTextStatus(status: string): status is TextStatus {
  return ["in_progress", "completed", "defunct"].includes(status);
}

/**
 * Check if status band is valid
 */
export function isValidStatusBand(band: string): band is StatusBand {
  return ["ahead", "on-track", "at-risk", "behind"].includes(band);
}

// ==================== Constants ====================

/**
 * Available text statuses
 */
export const TEXT_STATUSES: TextStatus[] = [
  "draft",
  "in_progress",
  "completed",
  "defunct",
  "cancelled",
];

/**
 * Status band labels
 */
export const STATUS_BAND_LABELS: Record<StatusBand, string> = {
  ahead: "Ahead",
  "on-track": "On Track",
  "at-risk": "At Risk",
  behind: "Behind",
};

/**
 * Status band colors (CSS variable names)
 */
export const STATUS_BAND_COLORS: Record<StatusBand, string> = {
  ahead: "var(--color-status-ahead)",
  "on-track": "var(--color-status-ontrack)",
  "at-risk": "var(--color-status-atrisk)",
  behind: "var(--color-status-behind)",
};

/**
 * Status band CSS classes
 */
export const STATUS_BAND_CLASSES: Record<StatusBand, string> = {
  ahead: "is-success",
  "on-track": "is-info",
  "at-risk": "is-warning",
  behind: "is-danger",
};
