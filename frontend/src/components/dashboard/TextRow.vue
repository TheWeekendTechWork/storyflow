<template>
  <div class="text-row" :class="{ 'is-expanded': expanded }">
    <div class="text-row-header" @click="handleToggle" role="button" tabindex="0" @keypress.enter="handleToggle" @keypress.space.prevent="handleToggle">
      <div class="text-row-main">
        <h4 class="text-title">{{ text.title }}</h4>
        <div class="text-meta">
          <span class="text-words">{{ formatNumber(text.words_count) }} words</span>
          <span class="text-dot">•</span>
          <span class="text-progress">{{ text.pct_of_target }}% of target</span>
          <span class="text-dot">•</span>
          <span class="text-updated">{{ formatDate(text.updated_at) }}</span>
        </div>
      </div>
      
      <div class="text-row-actions">
        <div 
          class="progress-bar-mini" 
          role="progressbar" 
          :aria-valuenow="text.pct_of_target" 
          aria-valuemin="0" 
          aria-valuemax="100"
          :aria-label="`${text.pct_of_target}% of target reached`"
        >
          <div class="progress-fill" :style="{ width: `${Math.min(text.pct_of_target, 100)}%` }"></div>
        </div>
        
        <div class="contributors-avatars" :aria-label="`${text.contributors.length} contributors`">
          <img 
            v-for="(contributor, index) in visibleContributors" 
            :key="contributor.user_id"
            :src="contributor.avatar" 
            :alt="contributor.name"
            :title="`${contributor.name}: ${formatNumber(contributor.words)} words (${contributor.pct_of_text}%)`"
            class="contributor-avatar"
            :style="{ zIndex: visibleContributors.length - index }"
          />
          <span v-if="remainingCount > 0" class="contributors-more" :title="`${remainingCount} more contributors`">
            +{{ remainingCount }}
          </span>
        </div>
        
        <span class="expand-icon" :class="{ 'is-rotated': expanded }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4.427 7.427l3.396 3.396a.25.25 0 00.354 0l3.396-3.396A.25.25 0 0011.396 7H4.604a.25.25 0 00-.177.427z"/>
          </svg>
        </span>
      </div>
    </div>
    
    <transition name="expand">
      <div v-if="expanded" class="text-row-details">
        <p class="text-excerpt">{{ text.excerpt }}</p>
        
        <div class="contributors-list">
          <h5 class="contributors-title">Contributors:</h5>
          <div class="contributors-grid">
            <div v-for="contributor in text.contributors" :key="contributor.user_id" class="contributor-item">
              <img :src="contributor.avatar" :alt="contributor.name" class="contributor-avatar-large" />
              <div class="contributor-info">
                <div class="contributor-name">{{ contributor.name }}</div>
                <div class="contributor-stats">
                  {{ formatNumber(contributor.words) }} words ({{ contributor.pct_of_text }}%)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import type { TextRow as TextRowType } from '@/types';
import { CONFIG } from '@/config';

// Props
interface Props {
  text: TextRowType;
  expanded?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  expanded: false,
});

// Emits
const emit = defineEmits<{
  toggle: [];
  click: [text: TextRowType];
}>();

// Computed
const visibleContributors = computed(() => {
  return props.text.contributors.slice(0, CONFIG.UI.CONTRIBUTOR_AVATAR_LIMIT);
});

const remainingCount = computed(() => {
  return Math.max(0, props.text.contributors.length - CONFIG.UI.CONTRIBUTOR_AVATAR_LIMIT);
});

// Methods
function handleToggle() {
  emit('toggle');
}

function formatNumber(num: number): string {
  return num.toLocaleString();
}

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
  return date.toLocaleDateString();
}
</script>

<style lang="scss" scoped>
.text-row {
  background: #073642; /* Solarized dark background highlight */
  border: 1px solid #586e75; /* Solarized dark comments */
  border-radius: 6px;
  margin-bottom: 0.75rem;
  transition: all 0.2s ease;

  &:hover {
    border-color: #268bd2; /* Solarized dark blue */
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  }

  &.is-expanded {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
  }
}

.text-row-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  cursor: pointer;
  gap: 1rem;

  &:focus {
    outline: 2px solid #268bd2; /* Solarized dark blue */
    outline-offset: -2px;
  }
}

.text-row-main {
  flex: 1;
  min-width: 0;
}

.text-title {
  font-size: 1rem;
  font-weight: 600;
  color: #839496; /* Solarized dark text */
  margin: 0 0 0.25rem 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.text-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: #586e75; /* Solarized dark comments */
  flex-wrap: wrap;
}

.text-dot {
  color: #586e75; /* Solarized dark comments */
}

.text-row-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.progress-bar-mini {
  width: 80px;
  height: 8px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 4px;
  overflow: hidden;
  position: relative;

  @media screen and (max-width: 768px) {
    width: 60px;
  }
}

.progress-fill {
  height: 100%;
  background: #268bd2; /* Solarized dark blue */
  transition: width 0.3s ease;
  border-radius: 4px;
}

.contributors-avatars {
  display: flex;
  align-items: center;
  margin-left: -0.25rem;
}

.contributor-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid #073642; /* Solarized dark background highlight */
  margin-left: -8px;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.1);
    z-index: 10 !important;
  }
}

.contributors-more {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #586e75; /* Solarized dark comments */
  color: #002b36; /* Solarized dark base background */
  font-size: 0.65rem;
  font-weight: 600;
  border: 2px solid #073642; /* Solarized dark background highlight */
  margin-left: -8px;
}

.expand-icon {
  display: flex;
  align-items: center;
  color: #586e75; /* Solarized dark comments */
  transition: transform 0.2s ease;

  &.is-rotated {
    transform: rotate(180deg);
  }
}

.text-row-details {
  padding: 0 1rem 1rem 1rem;
  border-top: 1px solid #586e75; /* Solarized dark comments */
  margin-top: 0.5rem;
  padding-top: 1rem;
}

.text-excerpt {
  font-size: 0.875rem;
  line-height: 1.6;
  color: #839496; /* Solarized dark text */
  margin-bottom: 1rem;
}

.contributors-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #839496; /* Solarized dark text */
  margin-bottom: 0.75rem;
}

.contributors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
}

.contributor-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.contributor-avatar-large {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid #586e75; /* Solarized dark comments */
}

.contributor-info {
  flex: 1;
  min-width: 0;
}

.contributor-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: #839496; /* Solarized dark text */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.contributor-stats {
  font-size: 0.75rem;
  color: #586e75; /* Solarized dark comments */
}

// Expand transition
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
  max-height: 500px;
  opacity: 1;
}

.expand-enter-from,
.expand-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

// Mobile responsiveness
@media screen and (max-width: 768px) {
  .text-row-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .text-row-actions {
    width: 100%;
    justify-content: space-between;
  }

  .contributors-grid {
    grid-template-columns: 1fr;
  }
}
</style>
