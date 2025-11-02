<template>
  <div class="story-selection">
    <!-- Header -->
    <div class="story-selection-header">
      <div class="header-content">
        <router-link to="/dashboard" class="back-to-dashboard">
          <span class="icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
            </svg>
          </span>
          <span>Back to Dashboard</span>
        </router-link>
        <h2 class="title is-3">Choose Your Story Path</h2>
      </div>
      <p class="subtitle">Start a new story or continue an existing one</p>
    </div>

    <!-- Create New Root Story -->
    <div class="create-new-section">
      <button 
        @click="showCreateModal = true" 
        class="button is-primary is-large create-new-button"
      >
        <span class="icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
        </span>
        <span>Create New Root Story</span>
      </button>
      <p class="help-text">Start a fresh story from scratch</p>
    </div>

    <!-- Divider -->
    <div class="divider">
      <span>OR</span>
    </div>

    <!-- Continue Existing Story -->
    <div class="existing-stories-section">
      <div class="section-header">
        <h3 class="title is-4">Continue an Existing Story</h3>
        
        <!-- Search and Filter -->
        <div class="search-controls" v-if="!loading && stories.length > 0">
          <div class="field has-addons">
            <div class="control has-icons-left is-expanded">
              <input 
                v-model="searchQuery" 
                class="input" 
                type="text" 
                placeholder="Search stories by title..."
                @input="debouncedSearch"
              >
              <span class="icon is-left">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"/>
                </svg>
              </span>
            </div>
          </div>
          <div class="field">
            <div class="control">
              <div class="select">
                <select v-model="statusFilter">
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="defunct">Defunct</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Loading State -->
      <div v-if="loading" class="loading-container">
        <div class="loader"></div>
        <p>Loading stories...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="notification is-danger">
        <p>{{ error }}</p>
        <button @click="loadStories" class="button is-small is-light">Retry</button>
      </div>

      <!-- Stories List -->
      <div v-else-if="filteredStories.length > 0" class="stories-list">
        <div 
          v-for="story in filteredStories" 
          :key="story.id" 
          class="story-card"
          :class="{ 'is-locked': story.is_locked }"
          tabindex="0"
          @keypress.enter="selectStory(story)"
        >
          <div class="story-card-header">
            <div class="story-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
              </svg>
            </div>
            <div class="story-info">
              <h4 class="story-title">{{ story.story_title }}</h4>
              <div class="story-meta">
                <span class="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3,3H21V7H3V3M3,11H21V15H3V11M3,19H21V23H3V19Z"/>
                  </svg>
                  {{ formatNumber(story.total_words) }} words
                </span>
                <span class="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z"/>
                  </svg>
                  {{ getContributorCount(story) }} contributor{{ getContributorCount(story) !== 1 ? 's' : '' }}
                </span>
                <span class="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z"/>
                  </svg>
                  {{ formatDate(story.last_updated_timestamp) }}
                </span>
              </div>
              <div class="story-status">
                <span 
                  class="tag" 
                  :class="getStatusClass(story.status)"
                >
                  {{ getStatusLabel(story.status) }}
                </span>
                <span v-if="story.branch_count > 0" class="tag is-info">
                  {{ story.branch_count }} branch{{ story.branch_count !== 1 ? 'es' : '' }}
                </span>
                <span v-if="story.total_words === 0" class="tag is-warning">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z"/>
                  </svg>
                  No content yet
                </span>
                <span v-if="story.is_locked" class="tag is-dark">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z"/>
                  </svg>
                  Locked
                </span>
              </div>
            </div>
          </div>

          <div class="story-card-actions">
            <button 
              v-if="!story.is_locked"
              @click="selectStory(story)" 
              class="button is-primary is-outlined"
              :disabled="story.is_locked || story.total_words === 0"
              :title="story.total_words === 0 ? 'Cannot branch: story has no content yet' : ''"
            >
              <span class="icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z"/>
                </svg>
              </span>
              <span>Continue This Story</span>
            </button>
            <button 
              @click="viewBranches(story)" 
              class="button is-info is-outlined"
              v-if="story.branch_count > 0"
            >
              <span class="icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z"/>
                </svg>
              </span>
              <span>View Branches ({{ story.branch_count }})</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor" opacity="0.3">
          <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
        </svg>
        <p>No stories available yet</p>
        <p class="help-text">Create your first root story to get started!</p>
      </div>
    </div>

    <!-- Create Root Story Modal -->
    <div class="modal" :class="{ 'is-active': showCreateModal }">
      <div class="modal-background" @click="showCreateModal = false"></div>
      <div class="modal-card">
        <header class="modal-card-head">
          <p class="modal-card-title">Create New Root Story</p>
          <button class="delete" @click="showCreateModal = false" aria-label="close"></button>
        </header>
        <section class="modal-card-body">
          <div class="field">
            <label class="label">Story Title</label>
            <div class="control">
              <input 
                v-model="newStoryTitle" 
                class="input" 
                type="text" 
                placeholder="Enter a captivating title..."
                @keyup.enter="createNewStory"
              >
            </div>
            <p class="help">Choose a title that captures the essence of your story</p>
          </div>

          <div class="field">
            <label class="label">Your Username</label>
            <div class="control">
              <input 
                v-model="username" 
                class="input" 
                type="text" 
                placeholder="Enter your username..."
                @keyup.enter="createNewStory"
              >
            </div>
          </div>
        </section>
        <footer class="modal-card-foot">
          <button 
            @click="createNewStory" 
            class="button is-primary"
            :disabled="!newStoryTitle.trim() || !username.trim() || creating"
            :class="{ 'is-loading': creating }"
          >
            Create Story
          </button>
          <button @click="showCreateModal = false" class="button">Cancel</button>
        </footer>
      </div>
    </div>

    <!-- Branches Modal -->
    <div class="modal" :class="{ 'is-active': showBranchesModal }">
      <div class="modal-background" @click="showBranchesModal = false"></div>
      <div class="modal-card modal-card-large">
        <header class="modal-card-head">
          <p class="modal-card-title">
            Branches of "{{ selectedStory?.story_title }}"
          </p>
          <button class="delete" @click="showBranchesModal = false" aria-label="close"></button>
        </header>
        <section class="modal-card-body">
          <div v-if="loadingBranches" class="loading-container">
            <div class="loader"></div>
            <p>Loading branches...</p>
          </div>
          <div v-else-if="branches.length > 0" class="branches-list">
            <div 
              v-for="branch in branches" 
              :key="branch.id" 
              class="branch-item"
            >
              <h5 class="branch-title">{{ branch.story_title }}</h5>
              <div class="branch-meta">
                <span>{{ formatNumber(branch.total_words) }} words</span>
                <span>by {{ branch.created_by }}</span>
                <span>{{ formatDate(branch.created_date) }}</span>
              </div>
              <button 
                @click="selectBranch(branch)" 
                class="button is-small is-primary is-outlined"
                :disabled="branch.is_locked"
              >
                Continue This Branch
              </button>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>No branches yet</p>
          </div>
        </section>
        <footer class="modal-card-foot">
          <button @click="showBranchesModal = false" class="button">Close</button>
        </footer>
      </div>
    </div>

    <!-- Username Required Modal -->
    <div class="modal" :class="{ 'is-active': showUsernameModal }">
      <div class="modal-background" @click="showUsernameModal = false"></div>
      <div class="modal-card">
        <header class="modal-card-head">
          <p class="modal-card-title">Enter Your Username</p>
          <button class="delete" @click="showUsernameModal = false" aria-label="close"></button>
        </header>
        <section class="modal-card-body">
          <div class="field">
            <label class="label">Username</label>
            <div class="control">
              <input
                v-model="username"
                class="input"
                type="text"
                placeholder="Enter your username..."
                @keyup.enter="confirmUsername"
                ref="usernameInput"
              >
            </div>
            <p class="help">Your username will be used to identify your contributions</p>
          </div>
        </section>
        <footer class="modal-card-foot">
          <button
            @click="confirmUsername"
            class="button is-primary"
            :disabled="!username.trim()"
          >
            Continue
          </button>
          <button @click="showUsernameModal = false" class="button">Cancel</button>
        </footer>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { showToast } from '@/utils/toast';
import type { Story, TextStatus } from '@/types';
import { realApi } from '@/api/realServer';

// Emits
const emit = defineEmits<{
  (e: 'story-selected', story: Story, isBranch: boolean): void;
  (e: 'story-created', flowId: string, storyId: number): void;
}>();

import { useAuthStore } from '@/stores/auth';

// State
const stories = ref<Story[]>([]);
const branches = ref<Story[]>([]);
const selectedStory = ref<Story | null>(null);
const loading = ref(false);
const loadingBranches = ref(false);
const error = ref<string | null>(null);
const showCreateModal = ref(false);
const showBranchesModal = ref(false);
const showUsernameModal = ref(false);
const newStoryTitle = ref('');
const username = ref('');
const creating = ref(false);
const searchQuery = ref('');
const statusFilter = ref<TextStatus | 'all'>('all');
let searchTimeout: ReturnType<typeof setTimeout> | null = null;
const usernameInput = ref<HTMLInputElement>();

// Computed filtered stories
const filteredStories = computed(() => {
  let filtered = stories.value;
  
  // Filter by search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(story => 
      story.story_title.toLowerCase().includes(query) ||
      story.created_by.toLowerCase().includes(query)
    );
  }
  
  // Filter by status
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(story => story.status === statusFilter.value);
  }
  
  return filtered;
});

// Debounced search
function debouncedSearch() {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  searchTimeout = setTimeout(() => {
    // Search is handled by computed property
  }, 300);
}

// Load stories on mount
onMounted(() => {
  loadStories();
  // Try to load username from localStorage
  const auth = useAuthStore();

  // If the user is authenticated, prefer their display name or username.
  // Otherwise keep the field empty so anonymous users must enter a name.
  if (auth.user) {
    username.value = auth.user.display_name || auth.user.username || '';
  } else {
    username.value = '';
  }

  // Keep the username in sync if auth state changes (login/logout)
  watch(
    () => auth.user,
    (newUser) => {
      if (newUser) {
        username.value = newUser.display_name || newUser.username || '';
      } else {
        // If logged out, clear the username input
        username.value = '';
      }
    }
  );

  // Focus username input when modal opens
  watch(showUsernameModal, (isVisible) => {
    if (isVisible) {
      nextTick(() => {
        usernameInput.value?.focus();
      });
    }
  });
});

/**
 * Load all root stories
 */
async function loadStories() {
  loading.value = true;
  error.value = null;
  
  try {
    // Load all root stories
    const response = await realApi.stories.getRootStories({ status: 'all' });
    const rootStories = response.stories;
    
    // Load branches for each root story and flatten the list
    const allStories = [...rootStories];
    
    for (const rootStory of rootStories) {
      if (rootStory.branch_count > 0) {
        try {
          const branchResponse = await realApi.stories.getBranches(rootStory.id);
          // Add branches to the list (they'll appear as separate stories)
          allStories.push(...branchResponse.branches);
        } catch (err) {
          console.error(`Error loading branches for story ${rootStory.id}:`, err);
        }
      }
    }
    
    // Filter out drafts that don't belong to current user
    stories.value = allStories.filter(story => {
      if (story.status === 'draft') {
        return story.created_by === username.value;
      }
      return true; // Show all published stories
    });
  } catch (err) {
    error.value = 'Failed to load stories. Please try again.';
    console.error('Error loading stories:', err);
  } finally {
    loading.value = false;
  }
}

/**
 * Create a new root story
 */
async function createNewStory() {
  if (!newStoryTitle.value.trim() || !username.value.trim()) return;
  
  creating.value = true;
  
  try {
    // Save username for future use
    localStorage.setItem('storyflow_username', username.value);
    
    const response = await realApi.stories.createRootStory({
      story_title: newStoryTitle.value,
      created_by: username.value,
    });
    
    showCreateModal.value = false;
    newStoryTitle.value = '';
    
    // Emit event to parent to navigate to editor
    emit('story-created', response.flow_id, response.story.id);
  } catch (err) {
    showToast({ key: 'toast.error.create_failed' }, 'error');
    console.error('Error creating story:', err);
  } finally {
    creating.value = false;
  }
}

/**
 * Select a story to continue
 */
async function selectStory(story: Story) {
  // Check if username is set
  if (!username.value.trim()) {
    showUsernameModal.value = true;
    // Store the story to select after username is confirmed
    selectedStory.value = story;
    return;
  }

  // Clear any previously selected story
  selectedStory.value = null;

  // If it's a draft, check if user can edit it
  if (story.status === 'draft') {
    try {
      const canEdit = await realApi.stories.canEditDraft(story.flow_id, username.value);
      if (!canEdit) {
        showToast({ key: 'toast.warning.only_edit_own_drafts' }, 'warning');
        return;
      }
      // Edit the draft directly
      emit('story-selected', story, false);
    } catch (error) {
      showToast({ key: 'toast.error.check_permissions' }, 'error');
      console.error('Error checking edit permissions:', error);
      return;
    }
  } else {
    // Prevent branching from stories with no content (server rejects these)
    if (!story.total_words || story.total_words === 0) {
      showToast({ key: 'toast.warning.noContent' }, 'warning');
      return;
    }

    // For published stories (in_progress, completed), create a branch
    try {
      const response = await realApi.stories.createBranch(story.id, {
        story_title: `${story.story_title} - continued by ${username.value}`,
        created_by: username.value
      });
      
      if (response.success && response.branch) {
        // Emit the newly created branch to continue editing
        emit('story-selected', response.branch, true);
      }
    } catch (error: any) {
      // Show specific error message from server
      const errorMessage = error.response?.data?.error || 'Failed to create branch. Please try again.';
      showToast({ key: 'toast.error.default', params: { message: errorMessage } }, 'error');
      console.error('Error creating branch:', error);
      return;
    }
  }
}

/**
 * Select a branch to continue
 */
function selectBranch(branch: Story) {
  showBranchesModal.value = false;
  emit('story-selected', branch, true);
}

/**
 * Confirm username and close modal
 */
function confirmUsername() {
  if (username.value.trim()) {
    // Save username to localStorage
    localStorage.setItem('storyflow_username', username.value.trim());
    showUsernameModal.value = false;
    
    // If we have a pending story selection, proceed with it
    if (selectedStory.value) {
      const storyToSelect = selectedStory.value;
      selectedStory.value = null;
      selectStory(storyToSelect);
    }
  }
}

/**
 * View branches of a story
 */
async function viewBranches(story: Story) {
  selectedStory.value = story;
  showBranchesModal.value = true;
  loadingBranches.value = true;
  
  try {
    const response = await realApi.stories.getBranches(story.id);
    branches.value = response.branches;
  } catch (err) {
    showToast({ key: 'toast.error.load_branches' }, 'error');
    console.error('Error loading branches:', err);
  } finally {
    loadingBranches.value = false;
  }
}

/**
 * Get contributor count from story
 */
function getContributorCount(story: Story): number {
  if (Array.isArray(story.contributors)) {
    return story.contributors.length;
  }
  return 1;
}

/**
 * Format number with commas
 */
function formatNumber(num: number): string {
  return num.toLocaleString();
}

/**
 * Format date as relative time
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

/**
 * Get status label
 */
function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    defunct: 'Defunct',
  };
  return labels[status] || status;
}

/**
 * Get status CSS class
 */
function getStatusClass(status: string): string {
  const classes: Record<string, string> = {
    in_progress: 'is-info',
    completed: 'is-success',
    cancelled: 'is-danger',
    defunct: 'is-warning',
  };
  return classes[status] || '';
}
</script>

<style lang="scss" scoped>
.story-selection {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.story-selection-header {
  text-align: center;
  margin-bottom: 3rem;

  .header-content {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2rem;
    margin-bottom: 1rem;
  }

  .back-to-dashboard {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #839496;
    text-decoration: none;
    padding: 0.5rem 1rem;
    border-radius: 6px;
    transition: all 0.2s ease;
    font-size: 0.9rem;

    &:hover {
      background: rgba(38, 139, 210, 0.1);
      color: #268bd2;
    }

    .icon {
      opacity: 0.7;
    }
  }

  .title {
    color: #839496;
    margin: 0;
  }

  .subtitle {
    color: #586e75;
  }
}

.create-new-section {
  text-align: center;
  margin-bottom: 2rem;

  .create-new-button {
    min-width: 300px;
    height: 60px;
    font-size: 1.1rem;
  }

  .help-text {
    margin-top: 0.5rem;
    color: #586e75;
  }
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 2rem 0;
  color: #586e75;

  &::before,
  &::after {
    content: '';
    flex: 1;
    border-bottom: 1px solid #586e75;
  }

  span {
    padding: 0 1rem;
    font-weight: 600;
  }
}

.existing-stories-section {
  margin-top: 2rem;

  .section-header {
    margin-bottom: 1.5rem;
  }

  .title {
    color: #839496;
    margin-bottom: 1rem;
  }

  .search-controls {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: 1.5rem;

    .field {
      margin-bottom: 0;
    }

    .control.is-expanded {
      flex: 1;
      min-width: 200px;
    }

    .input,
    .select select {
      background: #073642;
      border-color: #586e75;
      color: #839496;

      &::placeholder {
        color: #586e75;
      }

      &:focus {
        border-color: #268bd2;
      }
    }

    .icon {
      color: #586e75;
    }
  }
}

.loading-container {
  text-align: center;
  padding: 3rem;
  color: #586e75;

  .loader {
    margin: 0 auto 1rem;
  }
}

.stories-list {
  display: grid;
  gap: 1.5rem;
}

.story-card {
  background: #073642;
  border: 1px solid #586e75;
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.2s ease;
  cursor: pointer;

  &:hover:not(.is-locked),
  &:focus:not(.is-locked) {
    border-color: #268bd2;
    box-shadow: 0 4px 12px rgba(38, 139, 210, 0.15);
    outline: none;
  }

  &.is-locked {
    opacity: 0.7;
    cursor: not-allowed;
  }
}

.story-card-header {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;

  .story-icon {
    flex-shrink: 0;
    color: #268bd2;
  }

  .story-info {
    flex: 1;
  }

  .story-title {
    color: #839496;
    font-size: 1.25rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  .story-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 0.75rem;
    color: #586e75;
    font-size: 0.9rem;

    .meta-item {
      display: flex;
      align-items: center;
      gap: 0.25rem;

      svg {
        opacity: 0.7;
      }
    }
  }

  .story-status {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
}

.story-card-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #586e75;

  svg {
    margin-bottom: 1rem;
  }

  .help-text {
    margin-top: 0.5rem;
    font-size: 0.9rem;
  }
}

.modal-card-large {
  width: 90%;
  max-width: 800px;
}

.branches-list {
  display: grid;
  gap: 1rem;
}

.branch-item {
  background: #073642;
  border: 1px solid #586e75;
  border-radius: 6px;
  padding: 1rem;

  .branch-title {
    color: #839496;
    font-size: 1.1rem;
    margin-bottom: 0.5rem;
  }

  .branch-meta {
    display: flex;
    gap: 1rem;
    color: #586e75;
    font-size: 0.9rem;
    margin-bottom: 0.75rem;
  }
}

// Solarized Dark theme overrides
.modal-card {
  background: #002b36;

  .modal-card-head,
  .modal-card-foot {
    background: #073642;
    border-color: #586e75;
  }

  .modal-card-title {
    color: #839496;
  }

  .modal-card-body {
    background: #002b36;
    color: #839496;

    .label {
      color: #839496;
    }

    .input {
      background: #073642;
      border-color: #586e75;
      color: #839496;

      &::placeholder {
        color: #586e75;
      }

      &:focus {
        border-color: #268bd2;
      }
    }

    .help {
      color: #586e75;
    }
  }
}

.notification.is-danger {
  background: rgba(220, 50, 47, 0.1);
  color: #dc322f;
  border: 1px solid rgba(220, 50, 47, 0.3);
}
</style>
