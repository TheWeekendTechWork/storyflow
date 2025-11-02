<template>
  <div class="editor-view">
    <!-- Story Selection Screen (shown initially) -->
    <div v-if="!currentStory" class="selection-screen">
      <StorySelection 
        @story-selected="handleStorySelected"
        @story-created="handleStoryCreated"
      />
    </div>

    <!-- Editor Screen (shown after story selection) -->
    <div v-else class="editor-screen">
      <header class="app-header">
        <h1 class="title is-4 has-text-white">
          <button @click="backToSelection" class="back-link">
            <span class="icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path fill-rule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z"/>
              </svg>
            </span>
          </button>
          <span class="animated-text">{{ typedText }}</span>
        </h1>
      </header>
      
      <div class="editor-container">
        <div class="editor-wrapper">
          <!-- Story Context Info -->
          <div v-if="currentStory" class="story-context">
            <div class="context-header">
              <h3 class="context-title">{{ currentStory.story_title }}</h3>
              <div class="context-meta">
                <span v-if="currentStory.story_type === 'branch'" class="tag is-info">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z"/>
                  </svg>
                  Branch Story
                </span>
                <span class="word-count-badge">{{ formatNumber(currentStory.total_words) }} words</span>
                <span v-if="currentStory.story_type === 'root'" class="branch-count-badge">
                  {{ currentStory.branch_count }} branch{{ currentStory.branch_count !== 1 ? 'es' : '' }}
                </span>
              </div>
            </div>
            <div v-if="canPromote" class="promotion-banner">
              <p>🎉 Your story has reached 50,000 words! You can now promote it to a root story.</p>
              <button @click="promoteStory" class="button is-success is-small" :disabled="promoting">
                {{ promoting ? 'Promoting...' : 'Promote to Root Story' }}
              </button>
            </div>
          </div>

          <!-- Toolbar -->
          <div v-if="showToolbar" class="toolbar">
            <input 
              type="text" 
              v-model="storyTitle" 
              placeholder="Enter story title..." 
              class="title-input"
            />
            <div class="toolbar-actions">
              <button @click="formatText('bold')" class="toolbar-btn" title="Bold"><strong>B</strong></button>
              <button @click="formatText('italic')" class="toolbar-btn" title="Italic"><em>I</em></button>
              <button @click="formatText('underline')" class="toolbar-btn" title="Underline"><u>U</u></button>
              
              <!-- Word Count Display (compact) -->
              <span v-if="storyText.trim().length > 0" class="word-count-compact" :class="getWordCountClass">
                {{ wordCount }}/{{ wordCount < 1000 ? '1000' : '5000' }} words
              </span>
              
              <span v-if="autoSaveStatus" class="auto-save-status" :class="autoSaveStatus">
                {{ autoSaveMessage }}
              </span>
              
              <!-- Action Buttons (compact, in toolbar) -->
              <div v-if="storyText.trim().length > 0" class="toolbar-button-group">
                <!-- For new stories or drafts: Show both Save Draft and Publish buttons -->
                <template v-if="!currentStory || currentStory.status === 'draft'">
                  <!-- Save Draft Button -->
                  <button 
                    @click="saveDraft" 
                    class="button is-info is-outlined is-small draft-btn"
                    :disabled="savingDraft || !canSaveDraft"
                    :title="getDraftButtonTooltip"
                  >
                    <span class="icon is-small">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V7h10v2z"/>
                      </svg>
                    </span>
                    <span>{{ savingDraft ? 'Saving...' : 'Save Draft' }}</span>
                  </button>
                  
                  <!-- Publish Button -->
                  <button 
                    @click="publishDraft" 
                    class="button is-success is-small publish-btn"
                    :disabled="publishing || !canPublish"
                    :title="getPublishButtonTooltip"
                  >
                    <span class="icon is-small">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M5 4v3h5.5v12h3V7H19V4z"/>
                      </svg>
                    </span>
                    <span>{{ publishing ? 'Publishing...' : 'Publish' }}</span>
                  </button>
                </template>
                
                <!-- Save Changes Button (for published stories) -->
                <button 
                  v-else-if="currentStory && (currentStory.status === 'in_progress' || currentStory.status === 'completed')"
                  @click="saveStory" 
                  class="button is-primary is-small save-btn"
                  :disabled="saving"
                >
                  <span class="icon is-small">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V7h10v2z"/>
                    </svg>
                  </span>
                  <span>{{ saving ? 'Saving...' : hasUnsavedChanges ? 'Save Changes' : 'Saved' }}</span>
                </button>
              </div>
            </div>
          </div>
          
          <!-- Textarea -->
          <div v-if="parentContent" class="parent-content-display">
            <h4>Parent: {{ parentStory?.story_title }}</h4>
            <div class="content">{{ parentContent }}</div>
          </div>
          <textarea
            ref="textarea"
            class="textarea is-large typewriter-editor"
            placeholder="Start writing your story..."
            v-model="storyText"
            @input="adjustHeight"
            @focus="showToolbar = true"
            @blur="handleBlur"
          ></textarea>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { showToast } from '@/utils/toast';
import { useRouter } from 'vue-router';
import type { Story } from '@/types';
import StorySelection from '@/components/StorySelection.vue';
import { realApi } from '@/api/realServer';
import { confirm } from '@/utils/confirm';
import { t } from '@/utils/i18n';

// Router
const router = useRouter();

// Refs
const textarea = ref<HTMLTextAreaElement | null>(null);
const storyText = ref('');
const storyTitle = ref('');
const showToolbar = ref(false);
const typedText = ref('Storyflow');
const currentStory = ref<Story | null>(null);
const currentFlowId = ref<string | null>(null);
const currentUsername = ref<string>(''); // Track the username for current story
const parentStory = ref<Story | null>(null);
const parentContent = ref<string>('');
const isBranchContribution = ref(false); // Track if this is a branch contribution
const saving = ref(false);
const promoting = ref(false);
const savingDraft = ref(false);
const publishing = ref(false);
const autoSaveStatus = ref<'saving' | 'saved' | 'error' | null>(null);
const autoSaveMessage = ref('');
const hasUnsavedChanges = ref(false);
const lastSavedContent = ref('');
let autoSaveTimeout: ReturnType<typeof setTimeout> | null = null;

// Computed
const wordCount = computed(() => {
  if (!storyText.value.trim()) return 0;
  return storyText.value.trim().split(/\s+/).length;
});

const canPromote = computed(() => {
  if (!currentStory.value) return false;
  return (
    currentStory.value.story_type === 'branch' &&
    currentStory.value.total_words >= 50000 &&
    !currentStory.value.is_locked
  );
});

// Button enable/disable logic based on word count
const canSaveDraft = computed(() => {
  // Save draft enabled when user starts writing (any word count < 1000)
  return wordCount.value > 0 && wordCount.value < 1000;
});

const canPublish = computed(() => {
  // Publish enabled only when between 1000 and 5000 words
  return wordCount.value >= 1000 && wordCount.value <= 5000;
});

// Word count display helpers
const getWordCountClass = computed(() => {
  if (wordCount.value === 0) return '';
  if (wordCount.value < 1000) return 'draft-range';
  if (wordCount.value > 5000) return 'over-limit';
  return 'publish-range';
});

const getDraftButtonTooltip = computed(() => {
  if (wordCount.value === 0) {
    return 'Start writing to save as draft';
  } else if (wordCount.value >= 1000) {
    return 'Draft saves are for stories under 1000 words';
  } else {
    return 'Save your story as a draft (under 1000 words)';
  }
});

const getPublishButtonTooltip = computed(() => {
  if (wordCount.value < 1000) {
    return `Need ${1000 - wordCount.value} more words to publish (minimum 1000)`;
  } else if (wordCount.value > 5000) {
    return `Story exceeds 5000 word limit by ${wordCount.value - 5000} words`;
  } else {
    return 'Publish your story (1000-5000 words)';
  }
});

// Watch for content changes to trigger auto-save
watch(storyText, () => {
  hasUnsavedChanges.value = storyText.value !== lastSavedContent.value;
  
  if (hasUnsavedChanges.value && wordCount.value >= 1000) {
    // Clear existing timeout
    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
    }
    
    // Set new timeout for auto-save (5 seconds of inactivity)
    autoSaveTimeout = setTimeout(() => {
      autoSave();
    }, 5000);
  }
});

// Auto-save function
async function autoSave() {
  if (!currentFlowId.value || !storyTitle.value.trim() || wordCount.value < 1000) {
    return;
  }
  
  autoSaveStatus.value = 'saving';
  autoSaveMessage.value = 'Saving...';
  
  try {
    const username = currentUsername.value || localStorage.getItem('storyflow_username') || 'Anonymous';

    // Save draft to existing flow_id (editor should have set currentFlowId when creating/loading)
    await realApi.stories.saveDraft(currentFlowId.value, {
      title: storyTitle.value,
      content: storyText.value,
      wordCount: wordCount.value,
      username,
      append: isBranchContribution.value, // Append to parent content if this is a branch
    });

    autoSaveStatus.value = 'saved';
    autoSaveMessage.value = '✓ Auto-saved';
    hasUnsavedChanges.value = false;
    lastSavedContent.value = storyText.value;

    // Clear status after 3 seconds
    setTimeout(() => {
      autoSaveStatus.value = null;
      autoSaveMessage.value = '';
    }, 3000);
  } catch (error) {
    autoSaveStatus.value = 'error';
    autoSaveMessage.value = '✗ Save failed';
    console.error('Auto-save failed:', error);
  }
}

// Cleanup timeout on unmount
onBeforeUnmount(() => {
  if (autoSaveTimeout) {
    clearTimeout(autoSaveTimeout);
  }
});

// Methods
function adjustHeight() {
  nextTick(() => {
    if (textarea.value) {
      textarea.value.style.height = 'auto';
      textarea.value.style.height = textarea.value.scrollHeight + 'px';
    }
  });
}

function handleBlur() {
  // Keep toolbar visible if clicking on toolbar elements
  setTimeout(() => {
    const toolbarHover = document.querySelector('.toolbar:hover');
    const submitHover = document.querySelector('.submit-btn:hover');
    if (!toolbarHover && !submitHover) {
      showToolbar.value = false;
    }
  }, 200);
}

function formatText(format: 'bold' | 'italic' | 'underline') {
  if (!textarea.value) return;
  
  const start = textarea.value.selectionStart;
  const end = textarea.value.selectionEnd;
  const selectedText = storyText.value.substring(start, end);
  
  if (selectedText) {
    let formatted = selectedText;
    if (format === 'bold') formatted = `**${selectedText}**`;
    if (format === 'italic') formatted = `*${selectedText}*`;
    if (format === 'underline') formatted = `__${selectedText}__`;
    
    storyText.value = storyText.value.substring(0, start) + formatted + storyText.value.substring(end);
  }
}

/**
 * Handle story selection from StorySelection component
 */
async function handleStorySelected(story: Story, _isBranch: boolean) {
  currentStory.value = story;
  currentFlowId.value = story.flow_id;
  storyTitle.value = story.story_title;
  
  // Store the creator's username for this story (for permission checks later)
  currentUsername.value = story.created_by || localStorage.getItem('storyflow_username') || 'Anonymous';
  
  // If this selection is a branch, handle differently:
  // - Load parent content as read-only
  // - Start with empty editable area for user's contribution
  if (_isBranch && (story as any).parent_story_id) {
    isBranchContribution.value = true;
    try {
      const parentResp = await realApi.stories.getStoryById((story as any).parent_story_id);
      parentStory.value = parentResp.story;
      if (parentResp.story && parentResp.story.flow_id) {
        try {
          const parentContentResp = await realApi.story.get(parentResp.story.flow_id);
          parentContent.value = parentContentResp.content || '';
        } catch (err) {
          console.error('Failed to load parent story content:', err);
          parentContent.value = '';
        }
      }
    } catch (err) {
      console.error('Failed to load parent story details:', err);
      parentStory.value = null;
      parentContent.value = '';
    }
    
    // For branches, start with empty editable area (user will add their contribution)
    storyText.value = '';
  } else {
    // For non-branch stories (root or editing own draft), load the existing content
    isBranchContribution.value = false;
    parentStory.value = null;
    parentContent.value = '';
    
    if (story.flow_id) {
      try {
        const response = await realApi.story.get(story.flow_id);
        storyText.value = response.content || '';
      } catch (error) {
        console.error('Failed to load story content:', error);
        storyText.value = '';
      }
    }
  }
}

  // If this selection is a branch, also fetch the parent story content
  // and show it read-only in the editor so the parent is not edited.
  


/**
 * Handle new story creation
 */
function handleStoryCreated(flowId: string, storyId: number) {
  currentFlowId.value = flowId;
  // Set username from localStorage for newly created story
  currentUsername.value = localStorage.getItem('storyflow_username') || 'Anonymous';
  // Load the story details
  loadStoryById(storyId);
}

/**
 * Load story by ID
 */
async function loadStoryById(storyId: number) {
  try {
    const response = await realApi.stories.getStoryById(storyId);
    currentStory.value = response.story;
    storyTitle.value = response.story.story_title;
    // Set username from the story's created_by field
    currentUsername.value = response.story.created_by || localStorage.getItem('storyflow_username') || 'Anonymous';
  } catch (error) {
    console.error('Failed to load story:', error);
  }
}

/**
 * Save story content
 */
async function saveStory() {
  if (!currentFlowId.value || !storyTitle.value.trim()) {
    showToast({ key: 'toast.warning.invalid_story' }, 'warning');
    return;
  }

  if (wordCount.value < 1000) {
    showToast({ key: 'toast.warning.min_words' }, 'warning');
    return;
  }
  
  saving.value = true;
  
  try {
    // Use the stored username for this story (set when story was selected)
    const username = currentUsername.value || localStorage.getItem('storyflow_username') || 'Anonymous';

    // If we don't have a canonical flow_id yet, create a root story first
    if (!currentFlowId.value) {
      const createResp = await realApi.stories.createRootStory({
        story_title: storyTitle.value,
        created_by: username,
      });

      if (createResp && createResp.flow_id) {
        currentFlowId.value = createResp.flow_id;
        // Load story details if available
        if (createResp.story && createResp.story.id) {
          await loadStoryById(createResp.story.id);
        }
      }
    }

    // Save the draft to the canonical flow_id
    const draftResp = await realApi.stories.saveDraft(currentFlowId.value, {
      title: storyTitle.value,
      content: storyText.value,
      wordCount: wordCount.value,
      username,
    });

    if (draftResp && draftResp.success) {
      lastSavedContent.value = storyText.value;
      hasUnsavedChanges.value = false;

      // Show success indicator
      autoSaveStatus.value = 'saved';
      autoSaveMessage.value = '✓ Saved';
      setTimeout(() => {
        autoSaveStatus.value = null;
        autoSaveMessage.value = '';
      }, 3000);

      // Reload story to update word count and other metadata
      if (currentStory.value) {
        await loadStoryById(currentStory.value.id);
      }
    }
  } catch (error) {
    showToast({ key: 'toast.error.save_failed' }, 'error');
    console.error('Error saving story:', error);
  } finally {
    saving.value = false;
  }
}

/**
 * Save story as draft
 */
async function saveDraft() {
  if (!currentFlowId.value || !storyTitle.value.trim()) {
    showToast({ key: 'toast.warning.invalid_story' }, 'warning');
    return;
  }

  if (wordCount.value === 0) {
    showToast({ key: 'toast.warning.draft_no_content' }, 'warning');
    return;
  }

  if (wordCount.value >= 1000) {
    showToast({ key: 'toast.warning.draft_too_long' }, 'warning');
    return;
  }

  savingDraft.value = true;

  try {
    // Use the stored username for this story (set when story was selected)
    const username = currentUsername.value || localStorage.getItem('storyflow_username') || 'Anonymous';

    const response = await realApi.stories.saveDraft(currentFlowId.value, {
      title: storyTitle.value,
      content: storyText.value,
      wordCount: wordCount.value,
      username,
      append: isBranchContribution.value, // Append to parent content if this is a branch
    });

    if (response.success) {
      lastSavedContent.value = storyText.value;
      hasUnsavedChanges.value = false;

      // Update current story status
      if (currentStory.value) {
        currentStory.value.status = 'draft';
        currentStory.value.total_words = wordCount.value;
      }

      // Show success indicator
      autoSaveStatus.value = 'saved';
      autoSaveMessage.value = '✓ Draft saved';
      setTimeout(() => {
        autoSaveStatus.value = null;
        autoSaveMessage.value = '';
      }, 3000);
    }
  } catch (error: any) {
    showToast({ key: 'toast.error.save_draft_failed', params: { message: error.message } }, 'error');
    console.error('Error saving draft:', error);
  } finally {
    savingDraft.value = false;
  }
}

/**
 * Publish draft to in_progress status
 */
async function publishDraft() {
  if (!currentFlowId.value) {
    showToast({ key: 'toast.warning.no_story_to_publish' }, 'warning');
    return;
  }

  if (wordCount.value < 1000) {
    showToast({ key: 'toast.warning.publish_min', params: { min: 1000, have: wordCount.value, need: 1000 - wordCount.value } }, 'warning');
    return;
  }

  if (wordCount.value > 5000) {
    showToast({ key: 'toast.warning.exceeds_limit', params: { over: wordCount.value - 5000 } }, 'warning');
    return;
  }

  const ok = await confirm({ message: t('confirm.publish_message') });
  if (!ok) return;

  publishing.value = true;

  try {
    // Use the stored username for this story (set when story was selected)
    const username = currentUsername.value || localStorage.getItem('storyflow_username') || 'Anonymous';

    // Persist current content to the canonical flow first so publish updates the same record.
    try {
      // Bypass client-side draft guards and call the API directly so content >=1000 words can be saved for publish.
      await realApi.stories.saveDraft(currentFlowId.value, {
        title: storyTitle.value,
        content: storyText.value,
        wordCount: wordCount.value,
        username,
        append: isBranchContribution.value, // Append to parent content if this is a branch
      });
    } catch (saveErr: any) {
      // If saving fails, surface the error and abort publish
      const msg = (saveErr && saveErr.message) ? saveErr.message : String(saveErr);
      showToast({ key: 'toast.error.save_before_publish_failed', params: { message: msg } }, 'error');
      console.error('Failed to save content before publishing:', saveErr);
      return;
    }

    const response = await realApi.stories.publishDraft(currentFlowId.value, username);

    if (response.success) {
      // Update current story status
      if (currentStory.value) {
        currentStory.value.status = 'in_progress';
      }

  showToast({ key: 'toast.success.published' }, 'success');

      // Navigate back to dashboard
      router.push('/dashboard');
    }
  } catch (error: any) {
    showToast({ key: 'toast.error.publish_failed', params: { message: error.message } }, 'error');
    console.error('Error publishing story:', error);
  } finally {
    publishing.value = false;
  }
}

/**
 * Promote branch to root story
 */
async function promoteStory() {
  if (!currentStory.value) return;
  
  const ok = await confirm({ message: t('confirm.promote_message') });
  if (!ok) return;
  
  promoting.value = true;
  
  try {
    await realApi.stories.promote(currentStory.value.id);
    showToast({ key: 'toast.success.promoted' }, 'success');
    
    // Reload story to see updated status
    await loadStoryById(currentStory.value.id);
  } catch (error: any) {
    showToast({ key: 'toast.error.promote_failed', params: { message: error.message } }, 'error');
    console.error('Error promoting story:', error);
  } finally {
    promoting.value = false;
  }
}

/**
 * Go back to story selection
 */
async function backToSelection() {
  const ok = await confirm({ message: t('confirm.go_back') });
  if (ok) {
    currentStory.value = null;
    currentFlowId.value = null;
    storyText.value = '';
    storyTitle.value = '';
  }
}

/**
 * Format number with commas
 */
function formatNumber(num: number): string {
  return num.toLocaleString();
}

// Lifecycle
onMounted(() => {
  adjustHeight();
});
</script>

<style scoped>
@import '@/styles/tokens.scss';

/* Editor uses dark mode Solarized theme */
body {
  background-color: var(--solarized-base03);
  margin: 0;
  padding: 0;
}

.editor-view {
  background-color: var(--solarized-base03);
  min-height: 100vh;
}

.app-header {
  background-color: var(--solarized-base02);
  padding: 0.5rem 1rem;
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 10;
  border-radius: 10px;
  border: 1px solid var(--solarized-base01);
}

.app-header .title {
  font-family: 'Press Start 2P', cursive;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--solarized-base0);
}

.back-link {
  color: var(--solarized-base0);
  opacity: 0.7;
  transition: opacity 0.2s;
}

.back-link:hover {
  opacity: 1;
  color: var(--solarized-blue);
}

.animated-text {
  background: linear-gradient(45deg, 
    var(--solarized-red), 
    var(--solarized-orange), 
    var(--solarized-yellow), 
    var(--solarized-green), 
    var(--solarized-cyan), 
    var(--solarized-blue), 
    var(--solarized-violet), 
    var(--solarized-magenta)
  );
  background-size: 400% 400%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: colorShift 30s ease-in-out infinite;
}

@keyframes colorShift {
  0% { background-position: 0% 50%; }
  16.67% { background-position: 100% 50%; }
  33.33% { background-position: 200% 50%; }
  50% { background-position: 300% 50%; }
  66.67% { background-position: 400% 50%; }
  83.33% { background-position: 500% 50%; }
  100% { background-position: 600% 50%; }
}

.editor-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 10vh 10vw;
}

.editor-wrapper {
  position: relative;
  width: 80vw;
}

.toolbar {
  background-color: var(--solarized-base02);
  color: var(--solarized-base0);
  padding: 1rem;
  margin-bottom: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-radius: 4px 4px 0 0;
  border: 1px solid var(--solarized-base01);
  border-bottom: none;
}

.title-input {
  background-color: var(--solarized-base03);
  color: var(--solarized-base0);
  border: 1px solid var(--solarized-base01);
  padding: 0.5rem;
  font-size: 1.2rem;
  font-family: 'Courier New', Courier, monospace;
  border-radius: 4px;
}

.title-input::placeholder {
  color: var(--solarized-base01);
}

.typewriter-editor::placeholder {
  color: var(--solarized-base01);
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.toolbar-button-group {
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
  align-items: center;
}

.word-count-compact {
  padding: 0.3rem 0.75rem;
  border-radius: 3px;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.3s ease;
  border: 1px solid;
}

.word-count-compact.draft-range {
  color: var(--solarized-blue);
  background: rgba(38, 139, 210, 0.15);
  border-color: rgba(38, 139, 210, 0.4);
}

.word-count-compact.publish-range {
  color: var(--solarized-green);
  background: rgba(133, 153, 0, 0.15);
  border-color: rgba(133, 153, 0, 0.4);
}

.word-count-compact.over-limit {
  color: var(--solarized-red);
  background: rgba(220, 50, 47, 0.15);
  border-color: rgba(220, 50, 47, 0.4);
  animation: pulse 2s infinite;
}

.toolbar-btn {
  background-color: var(--solarized-base02);
  color: var(--solarized-base0);
  border: 1px solid var(--solarized-base01);
  padding: 0.3rem 0.6rem;
  cursor: pointer;
  border-radius: 3px;
  font-size: 0.9rem;
  transition: background-color 0.2s ease;
}

.toolbar-btn:hover {
  background-color: var(--solarized-base03);
  border-color: var(--solarized-blue);
}

.word-count {
  margin-left: auto;
  padding: 0.3rem 0.6rem;
  background-color: var(--solarized-green);
  border-radius: 3px;
  font-size: 0.9rem;
  color: var(--solarized-base03);
}

.word-count.warning {
  background-color: var(--solarized-red);
  color: var(--solarized-base03);
}

.auto-save-status {
  font-size: 0.8rem;
  margin-left: 1rem;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  transition: all 0.3s ease;
  font-weight: 500;
}

.auto-save-status.saving {
  color: var(--solarized-blue);
  background: rgba(38, 139, 210, 0.15);
}

.auto-save-status.saved {
  color: var(--solarized-green);
  background: rgba(133, 153, 0, 0.15);
}

.auto-save-status.error {
  color: var(--solarized-red);
  background: rgba(220, 50, 47, 0.15);
}

.submit-btn {
  position: absolute;
  top: -50px;
  right: 0;
  background: var(--solarized-blue);
  color: var(--solarized-base03);
  border: 1px solid var(--solarized-base01);
  padding: 0.8rem 1.5rem;
  font-size: 1rem;
  font-weight: bold;
  border-radius: 25px;
  cursor: pointer;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s, box-shadow 0.2s, background-color 0.2s;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 8px rgba(0, 0, 0, 0.4);
  background: var(--solarized-cyan);
}

.submit-btn:active {
  transform: translateY(0);
}

.typewriter-editor {
  width: 100%;
  min-height: 80vh;
  height: auto;
  font-family: 'Courier New', Courier, monospace;
  font-size: 1.2rem;
  line-height: 1.5;
  resize: none;
  border: 3px solid #666;
  border-radius: 0;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: relative;
  background: black;
  color: white;
}

.typewriter-editor:focus {
  border-color: var(--solarized-blue);
  box-shadow: 0 0 0 0.125em rgba(38, 139, 210, 0.25);
}

/* Story Branching UI Styles */
.selection-screen {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.story-context {
  background: var(--solarized-base02);
  border: 2px solid var(--solarized-base01);
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 2rem;
}

.context-title {
  color: var(--solarized-blue);
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.story-info {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.word-count-badge,
.branch-count-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: var(--solarized-base03);
  border: 1px solid var(--solarized-base01);
  border-radius: 4px;
  color: var(--solarized-base1);
  font-size: 0.9rem;
}

.word-count-badge {
  color: var(--solarized-green);
}

.branch-count-badge {
  color: var(--solarized-yellow);
}

.promotion-banner {
  background: linear-gradient(135deg, var(--solarized-green), var(--solarized-blue));
  color: white;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.promotion-banner h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
}

.promotion-banner p {
  margin: 0 0 1rem 0;
  opacity: 0.9;
}

.parent-content-display {
  background: var(--solarized-base03);
  border: 2px solid var(--solarized-base02);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  max-height: 300px;
  overflow-y: auto;
  position: relative;
}

.parent-content-display h4 {
  color: var(--solarized-blue);
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
}

.parent-content-display .content {
  color: var(--solarized-base1);
  line-height: 1.6;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.parent-content-display::-webkit-scrollbar {
  width: 8px;
}

.parent-content-display::-webkit-scrollbar-track {
  background: var(--solarized-base03);
}

.parent-content-display::-webkit-scrollbar-thumb {
  background: var(--solarized-base01);
  border-radius: 4px;
}

.parent-content-display::-webkit-scrollbar-thumb:hover {
  background: var(--solarized-base00);
}

/* Action Buttons Styling */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.toolbar-button-group .button {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-weight: 600;
  transition: all 0.2s ease;
  font-size: 0.85rem;
}

.toolbar-button-group .button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.toolbar-button-group .button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.draft-btn {
  background: linear-gradient(135deg, #209cee, #3273dc);
  border-color: #209cee;
  color: white;
}

.draft-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #1e87db, #2c5aa0);
  border-color: #1e87db;
}

.publish-btn {
  background: linear-gradient(135deg, #23d160, #20c997);
  border-color: #23d160;
  color: white;
}

.publish-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #1fc156, #1eb386);
  border-color: #1fc156;
}

.save-btn {
  background: linear-gradient(135deg, #ffdd57, #ffcc00);
  border-color: #ffdd57;
  color: #363636;
}

.save-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #ffdb4a, #ffb300);
  border-color: #ffdb4a;
}

/* Responsive design for toolbar buttons */
@media (max-width: 768px) {
  .toolbar {
    padding: 0.75rem;
  }
  
  .toolbar-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }
  
  .word-count-compact {
    font-size: 0.8rem;
    padding: 0.25rem 0.5rem;
  }
  
  .toolbar-button-group {
    margin-left: 0;
    justify-content: stretch;
    flex-direction: column;
  }
  
  .toolbar-button-group .button {
    justify-content: center;
    width: 100%;
  }
}
</style>
