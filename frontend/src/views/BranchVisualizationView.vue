<template>
  <div class="branch-visualization-view">

    <!-- Story Selection -->
    <div class="container section">
      <div class="box">
        <h2 class="subtitle is-5">Select a Story with Branches</h2>
        <div class="field">
          <div class="control">
            <div class="select is-fullwidth" :class="{ 'is-loading': loadingStories }">
              <select v-model="selectedStoryId" @change="loadStoryTree">
                <option :value="null">-- Select a story --</option>
                <option 
                  v-for="story in storiesWithBranches" 
                  :key="story.id" 
                  :value="story.id"
                >
                  {{ story.story_title }} ({{ story.branch_count }} branch{{ story.branch_count !== 1 ? 'es' : '' }})
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Tree Visualization -->
      <div v-if="storyTree" class="tree-container">
        <div class="tree-visualization">
          <TreeNode :node="storyTree" :level="0" />
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loadingTree" class="has-text-centered" style="padding: 3rem;">
        <div class="loader-wrapper">
          <div class="loader is-loading"></div>
          <p class="mt-4">Loading story tree...</p>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="!loadingStories && storiesWithBranches.length === 0" class="box has-text-centered" style="padding: 3rem;">
        <div class="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor" opacity="0.3">
            <path d="M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z"/>
          </svg>
          <h3 class="title is-5 mt-4">No Stories with Branches</h3>
          <p class="subtitle is-6">Create some branches from existing stories to see the tree visualization.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { realApi } from '@/api/realServer';
import type { Story, StoryTree } from '@/types';
import TreeNode from '@/components/TreeNode.vue';
import { showToast } from '@/utils/toast';

const router = useRouter();

// State
const storiesWithBranches = ref<Story[]>([]);
const selectedStoryId = ref<number | null>(null);
const storyTree = ref<StoryTree | null>(null);
const loadingStories = ref(false);
const loadingTree = ref(false);

// Methods
function goBack() {
  router.push('/dashboard');
}

async function loadStoriesWithBranches() {
  loadingStories.value = true;
  try {
    const response = await realApi.stories.getRootStories({ limit: 100 });
    // Filter stories that have at least one branch
    storiesWithBranches.value = response.stories.filter(
      (story: Story) => story.branch_count > 0
    );
  } catch (error) {
    console.error('Failed to load stories:', error);
    showToast({ key: 'toast.error.generic' }, 'error');
  } finally {
    loadingStories.value = false;
  }
}

async function loadStoryTree() {
  if (!selectedStoryId.value) {
    storyTree.value = null;
    return;
  }

  loadingTree.value = true;
  try {
    const response = await realApi.stories.getTree(selectedStoryId.value);
    storyTree.value = response.tree;
  } catch (error) {
    console.error('Failed to load story tree:', error);
    showToast({ key: 'toast.error.generic' }, 'error');
  } finally {
    loadingTree.value = false;
  }
}

// Lifecycle
onMounted(() => {
  loadStoriesWithBranches();
});
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.branch-visualization-view {
  min-height: 100vh;
  background: var(--color-bg-primary);
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  color: var(--color-text-primary);
}
.dashboard-header {
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border);
  padding: 24px 0;
  margin-bottom: 24px;
  box-shadow: none;
  .title {
    color: var(--color-accent-alt);
    margin: 0;
    font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  }
  .button.is-ghost {
    background: transparent;
    border: none;
    color: var(--color-text-primary);
    border-radius: 6px;
    &:hover {
      background: var(--color-bg-secondary);
      color: var(--color-accent);
    }
  }
}
.section {
  padding-top: 0;
}
.box {
  background: var(--color-card);
  box-shadow: 0 0 12px rgba(0,0,0,0.5);
  border-radius: 12px;
  color: var(--color-text-primary);
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
}
.tree-container {
  margin-top: 24px;
  background: var(--color-card);
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 0 12px rgba(0,0,0,0.5);
  border: 1px solid var(--color-border);
}
.tree-visualization {
  overflow-x: auto;
  padding: 16px;
}
.loader-wrapper .loader {
  width: 3rem;
  height: 3rem;
  border: 4px solid var(--color-border);
  border-top: 4px solid var(--color-accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.empty-state {
  color: var(--color-text-secondary);
  svg {
    margin: 0 auto;
    display: block;
    opacity: 0.5;
  }
}

.tree-container {
  margin-top: 2rem;
  background: var(--color-surface);
  border-radius: var(--border-radius);
  padding: 2rem;
  box-shadow: var(--card-shadow);
  border: 1px solid var(--color-border);
}

.tree-visualization {
  overflow-x: auto;
  padding: 1rem;
}

.loader-wrapper {
  .loader {
    width: 3rem;
    height: 3rem;
    border: 4px solid var(--color-border);
    border-top: 4px solid var(--color-primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto;
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  color: var(--color-text-secondary);
  
  svg {
    margin: 0 auto;
    display: block;
    opacity: 0.5;
  }
}
</style>
