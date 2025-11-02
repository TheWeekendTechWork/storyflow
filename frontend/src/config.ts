/**
 * StoryFlow Dashboard Configuration
 *
 * Central configuration file for dashboard constants and settings.
 */

export const CONFIG = {
  // Project target settings
  PROJECT_TARGET_WORDS: 50000,

  // Word count thresholds for status bands
  STATUS_THRESHOLDS: {
    AHEAD: 100, // >= 100% (≥ 50,000 words)
    ON_TRACK_MIN: 60, // 60% - 99% (30k - 49,999)
    AT_RISK_MIN: 30, // 30% - 59% (15k - 29,999)
    BEHIND: 0, // < 30% (< 15k)
  },

  // API endpoints
  API: {
    BASE_URL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    ENDPOINTS: {
      SUMMARY: "/api/summary",
      LEADERBOARD: "/api/leaderboard",
      TEXTS: "/api/texts",
      STORY: "/api/story",
      SUBMIT_STORY: "/api/submit-story",
    },
  },

  // Pagination settings
  PAGINATION: {
    LEADERBOARD_DEFAULT_LIMIT: 50,
    TEXTS_DEFAULT_LIMIT: 20,
    INFINITE_SCROLL_THRESHOLD: 200, // pixels from bottom
  },

  // UI settings
  UI: {
    CONTRIBUTOR_AVATAR_LIMIT: 5, // Max avatars to show inline
    EXCERPT_LENGTH: 150, // Characters for text excerpt
    ANIMATION_DURATION: 200, // milliseconds
  },

  // Cache settings
  CACHE: {
    TTL: 30000, // 30 seconds
    ENABLED: true,
  },
} as const;

// Export individual constants for convenience
export const PROJECT_TARGET_WORDS = CONFIG.PROJECT_TARGET_WORDS;
export const STATUS_THRESHOLDS = CONFIG.STATUS_THRESHOLDS;
export const API_BASE_URL = CONFIG.API.BASE_URL;
export const API_ENDPOINTS = CONFIG.API.ENDPOINTS;
