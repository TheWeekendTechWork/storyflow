/**
 * Unified API Service for StoryFlow Dashboard
 *
 * Provides a unified interface that uses real data from the backend.
 */

import { realApi } from "./realServer";
import type {
  Summary,
  LeaderboardEntry,
  TextRow,
  LeaderboardQuery,
  TextsQuery,
} from "@/types";

// Unified API interface - now uses only real data
export const api = {
  summary: {
    get: async (): Promise<Summary> => {
      return await realApi.summary.get();
    },
  },
  leaderboard: {
    get: async (
      _query: LeaderboardQuery = {}
    ): Promise<{
      users: LeaderboardEntry[];
      total: number;
      hasMore: boolean;
    }> => {
      // Note: query parameters not yet supported by backend
      return await realApi.leaderboard.get();
    },
  },
  texts: {
    get: async (
      query: TextsQuery = {}
    ): Promise<{
      texts: TextRow[];
      total: number;
      hasMore: boolean;
    }> => {
      return await realApi.texts.get(query);
    },
  },
  story: {
    get: async (
      flowId: string
    ): Promise<{ metadata: any; content: string }> => {
      return await realApi.story.get(flowId);
    },
    submit: async (data: {
      title: string;
      content: string;
      username: string;
      wordCount: number;
    }): Promise<{ success: boolean; flowId: string; id: number }> => {
      return await realApi.story.submit(data);
    },
  },
};

export default api;
