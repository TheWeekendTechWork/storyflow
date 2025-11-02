<template>
  <div class="mini-tabs">
    <div class="tabs is-boxed">
      <ul role="tablist">
        <li 
          v-for="tab in tabs" 
          :key="tab.value"
          :class="{ 'is-active': activeTab === tab.value }"
          role="presentation"
        >
          <a 
            @click="handleTabChange(tab.value)"
            @keypress.enter="handleTabChange(tab.value)"
            role="tab"
            :aria-selected="activeTab === tab.value"
            :aria-controls="`panel-${tab.value}`"
            :id="`tab-${tab.value}`"
            tabindex="0"
          >
            <span>{{ tab.label }}</span>
            <span v-if="!loading" class="tag is-rounded" :class="tab.class">
              {{ getCounts(tab.value) }}
            </span>
          </a>
        </li>
      </ul>
    </div>

    <div class="tab-content" :id="`panel-${activeTab}`" role="tabpanel" :aria-labelledby="`tab-${activeTab}`">
      <!-- Loading state -->
      <div v-if="loading" class="loading-container">
        <div class="loader"></div>
        <p>Loading texts...</p>
      </div>

      <!-- Empty state -->
      <div v-else-if="texts.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
          </svg>
        </div>
        <p class="empty-message">No {{ activeTabLabel }} texts yet</p>
      </div>

      <!-- Text list -->
      <div v-else class="texts-list">
        <TextRow
          v-for="text in texts"
          :key="text.id"
          :text="text"
          :expanded="expandedIds.has(text.id)"
          @toggle="toggleExpanded(text.id)"
          @click="handleTextClick(text)"
        />
      </div>

      <!-- Load more button -->
      <div v-if="hasMore && !loading" class="has-text-centered mt-4">
        <button @click="handleLoadMore" class="button is-light">
          Load More
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted } from 'vue';
import type { TextRow as TextRowType, TextStatus } from '@/types';
import TextRow from './TextRow.vue';
import { api } from '@/api';

// Props
interface Props {
  activeTab?: TextStatus;
}

const props = withDefaults(defineProps<Props>(), {
  activeTab: 'in_progress',
});

// Emits
const emit = defineEmits<{
  'tab-change': [tab: TextStatus];
}>();

// State
const activeTab = ref<TextStatus>(props.activeTab);
const texts = ref<TextRowType[]>([]);
const loading = ref(false);
const expandedIds = ref<Set<number>>(new Set());
const hasMore = ref(false);
const offset = ref(0);
const counts = ref({
  draft: 0,
  in_progress: 0,
  completed: 0,
  defunct: 0,
  cancelled: 0,
});

// Tabs configuration
const tabs = [
  { label: 'Drafts', value: 'draft' as TextStatus, class: 'is-light' },
  { label: 'In Progress', value: 'in_progress' as TextStatus, class: 'is-primary' },
  { label: 'Completed', value: 'completed' as TextStatus, class: 'is-success' },
  { label: 'Defunct', value: 'defunct' as TextStatus, class: 'is-danger' },
  { label: 'Cancelled', value: 'cancelled' as TextStatus, class: 'is-warning' },
];

// Computed
const activeTabLabel = computed(() => {
  const tab = tabs.find(t => t.value === activeTab.value);
  return tab?.label.toLowerCase() || '';
});

// Methods
async function loadTexts(reset: boolean = false) {
  loading.value = true;
  
  try {
    if (reset) {
      offset.value = 0;
      texts.value = [];
    }
    
    const response = await api.texts.get({
      status: activeTab.value,
      limit: 20,
      offset: offset.value,
    });
    
    if (reset) {
      texts.value = response.texts;
    } else {
      texts.value.push(...response.texts);
    }
    
    counts.value[activeTab.value] = response.total;
    hasMore.value = response.hasMore;
  } catch (error) {
    console.error('Failed to load texts:', error);
  } finally {
    loading.value = false;
  }
}

function handleTabChange(tab: TextStatus) {
  if (tab === activeTab.value) return;
  
  activeTab.value = tab;
  expandedIds.value.clear();
  emit('tab-change', tab);
  loadTexts(true);
}

function toggleExpanded(textId: number) {
  if (expandedIds.value.has(textId)) {
    expandedIds.value.delete(textId);
  } else {
    expandedIds.value.add(textId);
  }
}

function handleTextClick(text: TextRowType) {
  // Could emit event or navigate to text detail page
  console.log('Text clicked:', text);
}

function handleLoadMore() {
  offset.value += 20;
  loadTexts(false);
}

function getCounts(status: TextStatus): number {
  return counts.value[status] || 0;
}

// Load initial data
onMounted(() => {
  loadTexts(true);
  
  // Load counts for other tabs
  tabs.forEach(async (tab) => {
    if (tab.value !== activeTab.value) {
      try {
        const response = await api.texts.get({
          status: tab.value,
          limit: 1,
        });
        counts.value[tab.value] = response.total;
      } catch (error) {
        console.error(`Failed to load count for ${tab.value}:`, error);
      }
    }
  });
});

// Watch for prop changes
watch(() => props.activeTab, (newTab) => {
  if (newTab !== activeTab.value) {
    activeTab.value = newTab;
    loadTexts(true);
  }
});
</script>

<style lang="scss" scoped>
.mini-tabs {
  background: #073642; /* Solarized dark background highlight */
  border: 1px solid #586e75; /* Solarized dark comments */
  border-radius: 8px;
  overflow: hidden;
}

.tabs {
  margin-bottom: 0;
  border-bottom: 1px solid #586e75; /* Solarized dark comments */

  ul {
    border-bottom: none;
  }

  li {
    a {
      border-bottom: none;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      transition: all 0.2s ease;
      color: #839496; /* Solarized dark text */

      &:hover {
        background: rgba(0, 0, 0, 0.2);
      }

      .tag {
        font-size: 0.75rem;
        font-weight: 600;
      }
    }

    &.is-active a {
      border-bottom: 2px solid #268bd2; /* Solarized dark blue */
      color: #268bd2; /* Solarized dark blue */
      background: rgba(38, 139, 210, 0.1); /* Solarized dark blue with opacity */
    }
  }
}

.tab-content {
  padding: 1rem;
  max-height: 600px;
  overflow-y: auto;

  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #586e75; /* Solarized dark comments */
    border-radius: 4px;

    &:hover {
      background: #839496; /* Solarized dark text */
    }
  }
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  color: #586e75; /* Solarized dark comments */

  .loader {
    border: 3px solid rgba(0, 0, 0, 0.3);
    border-radius: 50%;
    border-top-color: #268bd2; /* Solarized dark blue */
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
    margin-bottom: 1rem;
  }

  p {
    font-size: 0.875rem;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  color: #586e75; /* Solarized dark comments */

  .empty-icon {
    margin-bottom: 1rem;
    opacity: 0.5;
  }

  .empty-message {
    font-size: 0.875rem;
  }
}

// Mobile responsiveness
@media screen and (max-width: 768px) {
  .tabs {
    font-size: 0.875rem;

    li a {
      padding: 0.5rem 0.75rem;

      .tag {
        font-size: 0.65rem;
      }
    }
  }

  .tab-content {
    max-height: 500px;
  }
}
</style>
