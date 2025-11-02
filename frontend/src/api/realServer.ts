/**
 * Real API Service for StoryFlow Dashboard
 *
 * Provides API calls to the Express backend for story branching and collaboration.
 */

import type {
  Summary,
  LeaderboardEntry,
  TextRow,
  TextsQuery,
  Story,
  StoryTree,
  StoryContributor,
} from "@/types";
import { PROJECT_TARGET_WORDS } from "@/config";

// Base API URL
const API_BASE = "http://localhost:3000/api";

/**
 * Get authorization headers with token from localStorage
 */
function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("auth_token");
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * Fetch wrapper with automatic auth header injection
 */
async function authFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const headers = {
    ...getAuthHeaders(),
    ...options.headers,
  };

  return fetch(url, { ...options, headers });
}

/**
 * Get project summary from real backend
 */
export async function getSummary(): Promise<Summary> {
  try {
    const response = await fetch(`${API_BASE}/dashboard/summary`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const summaryData = await response.json();

    // Transform the data to match the expected Summary interface
    return {
      project: summaryData.project,
      total_words: summaryData.total_words,
      pct_of_target: summaryData.pct_of_target,
      top_users: summaryData.top_users,
      active_texts_count: summaryData.active_texts_count,
      total_contributors: summaryData.total_contributors,
      total_stories: summaryData.total_stories,
      completion_percentage: summaryData.completion_percentage,
    };
  } catch (error) {
    console.error("Failed to fetch real summary:", error);
    throw error;
  }
}

/**
 * Get leaderboard from real backend
 * For now, returns empty since we don't have user aggregation in backend yet
 */
export async function getLeaderboard(): Promise<{
  users: LeaderboardEntry[];
  total: number;
  hasMore: boolean;
}> {
  try {
    // Get contributor statistics from the new endpoint
    const response = await fetch(`${API_BASE}/contributors/stats`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const contributors = await response.json();

    // Transform contributor data to LeaderboardEntry format
    const users: LeaderboardEntry[] = contributors.map(
      (contributor: any, index: number) => ({
        id: index + 1,
        name: contributor.username,
        handle: `@${contributor.username.toLowerCase()}`,
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${contributor.username}`,
        total_words: contributor.total_words,
        pct_of_target: Number(
          ((contributor.total_words / PROJECT_TARGET_WORDS) * 100).toFixed(2)
        ),
        active_texts_count: contributor.stories_contributed,
        last_7_day_words: 0, // TODO: Calculate from recent activity
        status: "ahead", // TODO: Calculate based on progress
      })
    );

    return {
      users,
      total: users.length,
      hasMore: false, // For now, return all contributors
    };
  } catch (error) {
    console.error("Failed to fetch real leaderboard:", error);
    throw error;
  }
}

/**
 * Get texts from real backend
 */
export async function getTexts(query: TextsQuery = {}): Promise<{
  texts: TextRow[];
  total: number;
  hasMore: boolean;
}> {
  try {
    const targetStatus = query.status || "in_progress";
    const limit = query.limit || 20;
    const offset = query.offset || 0;

    // Call the new /api/texts endpoint with proper contributor data
    const response = await fetch(
      `${API_BASE}/texts?status=${targetStatus}&limit=${limit}&offset=${offset}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Data is already properly formatted from the backend
    return {
      texts: data.texts.map((text: any) => ({
        ...text,
        expanded: false,
      })),
      total: data.total,
      hasMore: data.hasMore,
    };
  } catch (error) {
    console.error("Failed to fetch real texts:", error);
    throw error;
  }
}

/**
 * Get story by flow ID (real implementation)
 */
export async function getStory(
  flowId: string
): Promise<{ metadata: any; content: string }> {
  try {
    const response = await fetch(`${API_BASE}/story/${flowId}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch real story:", error);
    throw error;
  }
}

/**
 * Submit story (real implementation)
 */
export async function submitStory(data: {
  title: string;
  content: string;
  username: string;
  wordCount: number;
}): Promise<{ success: boolean; flowId: string; id: number }> {
  try {
    // Prefer canonical create + saveDraft flow to avoid creating duplicate flow_ids.
    const { title, content, username, wordCount, flowId } = data as any;

    // If caller provided a flowId, just save draft to that flow.
    if (flowId) {
      const saveResp = await saveDraft(flowId, {
        title,
        content,
        wordCount,
        username,
      });
      return {
        success: !!saveResp && !!saveResp.story,
        flowId,
        id: (saveResp.story && saveResp.story.id) || 0,
      };
    }

    // Otherwise, create a root story and then save the draft to the returned flow_id.
    const createResp = await createRootStory({
      story_title: title,
      created_by: username,
    });
    const newFlowId = createResp.flow_id;

    if (!newFlowId) {
      throw new Error("Failed to create root story");
    }

    const saved = await saveDraft(newFlowId, {
      title,
      content,
      wordCount,
      username,
    });

    return {
      success: !!saved && !!saved.story,
      flowId: newFlowId,
      id: (createResp.story && createResp.story.id) || 0,
    };
  } catch (error) {
    console.error("Failed to submit real story:", error);
    throw error;
  }
}

// ==================== Story Branching API ====================

/**
 * Get all root stories
 */
export async function getRootStories(
  params: { status?: string; limit?: number; offset?: number } = {}
): Promise<{ stories: Story[] }> {
  try {
    const queryParams = new URLSearchParams();
    if (params.status) queryParams.append("status", params.status);
    if (params.limit) queryParams.append("limit", params.limit.toString());
    if (params.offset) queryParams.append("offset", params.offset.toString());

    const response = await fetch(`${API_BASE}/stories?${queryParams}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch root stories:", error);
    throw error;
  }
}

/**
 * Create a new root story
 */
export async function createRootStory(data: {
  story_title: string;
  created_by: string;
}): Promise<{ success: boolean; story: Story; flow_id: string }> {
  try {
    const response = await authFetch(`${API_BASE}/stories`, {
      method: "POST",
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to create root story:", error);
    throw error;
  }
}

/**
 * Get story by ID
 */
export async function getStoryById(id: number): Promise<{ story: Story }> {
  try {
    const response = await fetch(`${API_BASE}/stories/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch story:", error);
    throw error;
  }
}

/**
 * Get story by flow ID (includes content)
 */
export async function getStoryByFlowId(flowId: string): Promise<{
  story_title: string;
  total_words: number;
  is_published: boolean;
  flow_id: string;
  created_date: string;
  last_edit_date: string;
  content: string;
  contributors: Array<{ username: string; contribution_words: number }>;
}> {
  try {
    const response = await fetch(`${API_BASE}/story/${flowId}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch story by flow ID:", error);
    throw error;
  }
}

/**
 * Create a branch from existing story
 */
export async function createStoryBranch(
  parentId: number,
  data: { story_title: string; created_by: string }
): Promise<{
  success: boolean;
  branch: Story;
  flow_id: string;
  parent_flow_id?: string;
}> {
  try {
    const response = await fetch(`${API_BASE}/stories/${parentId}/branch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to create branch:", error);
    throw error;
  }
}

/**
 * Get branches of a story
 */
export async function getStoryBranches(
  id: number
): Promise<{ branches: Story[] }> {
  try {
    const response = await fetch(`${API_BASE}/stories/${id}/branches`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch branches:", error);
    throw error;
  }
}

/**
 * Get story tree
 */
export async function getStoryTree(id: number): Promise<{ tree: StoryTree }> {
  try {
    const response = await fetch(`${API_BASE}/stories/${id}/tree`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch story tree:", error);
    throw error;
  }
}

/**
 * Get story contributors
 */
export async function getStoryContributors(
  id: number
): Promise<{ contributors: StoryContributor[] }> {
  try {
    const response = await fetch(`${API_BASE}/stories/${id}/contributors`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch contributors:", error);
    throw error;
  }
}

/**
 * Add contributor to story
 */
export async function addStoryContributor(
  id: number,
  username: string
): Promise<{ success: boolean }> {
  try {
    const response = await fetch(`${API_BASE}/stories/${id}/contributors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to add contributor:", error);
    throw error;
  }
}

/**
 * Vote to cancel story
 */
export async function voteStoryCancel(
  id: number,
  username: string,
  vote: "cancel" | "continue"
): Promise<{ voted: boolean; cancelled: boolean }> {
  try {
    const response = await fetch(`${API_BASE}/stories/${id}/cancel-vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, vote }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to vote:", error);
    throw error;
  }
}

/**
 * Promote branch to root story
 */
export async function promoteBranchToRoot(
  id: number
): Promise<{ success: boolean; story: Story }> {
  try {
    const response = await fetch(`${API_BASE}/stories/${id}/promote`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to promote branch:", error);
    throw error;
  }
}

/**
 * Save story as draft
 */
export async function saveDraft(
  flowId: string,
  draftData: {
    title: string;
    content: string;
    wordCount: number;
    username: string;
    append?: boolean;
  }
): Promise<{ success: boolean; story: Story }> {
  try {
    const response = await fetch(`${API_BASE}/stories/${flowId}/draft`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(draftData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to save draft:", error);
    throw error;
  }
}

/**
 * Publish draft to in_progress status
 */
export async function publishDraft(
  flowId: string,
  username: string
): Promise<{ success: boolean; story: Story }> {
  try {
    const response = await fetch(`${API_BASE}/stories/${flowId}/publish`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to publish draft:", error);
    throw error;
  }
}

/**
 * Check if user can edit a draft
 */
export async function canEditDraft(
  flowId: string,
  username: string
): Promise<boolean> {
  try {
    const response = await fetch(
      `${API_BASE}/stories/${flowId}/can-edit?username=${encodeURIComponent(
        username
      )}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result.can_edit;
  } catch (error) {
    console.error("Failed to check edit permissions:", error);
    throw error;
  }
}

/**
 * Delete an unpublished story (draft or in_progress only)
 */
export async function deleteStory(
  id: number,
  username: string
): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(
      `${API_BASE}/stories/${id}?username=${encodeURIComponent(username)}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.error || `HTTP error! status: ${response.status}`
      );
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to delete story:", error);
    throw error;
  }
}

export const realApi = {
  summary: {
    get: getSummary,
  },
  leaderboard: {
    get: getLeaderboard,
  },
  texts: {
    get: getTexts,
  },
  story: {
    get: getStory,
    submit: submitStory,
  },
  stories: {
    getRootStories,
    createRootStory,
    getStoryById,
    getStoryByFlowId,
    createBranch: createStoryBranch,
    getBranches: getStoryBranches,
    getTree: getStoryTree,
    getContributors: getStoryContributors,
    addContributor: addStoryContributor,
    vote: voteStoryCancel,
    promote: promoteBranchToRoot,
    saveDraft,
    publishDraft,
    canEditDraft,
    deleteStory,
  },
};

export default realApi;
