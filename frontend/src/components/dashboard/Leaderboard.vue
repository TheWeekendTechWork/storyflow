<template>
  <div class="leaderboard">
    <div class="leaderboard-header">
      <h2 class="title is-4">Leaderboard</h2>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="loading-container">
      <div class="loader"></div>
      <p>Loading leaderboard...</p>
    </div>

    <!-- Leaderboard list -->
    <div v-else class="leaderboard-list" role="list">
      <div
        v-for="(entry, index) in entries"
        :key="entry.id"
        class="leaderboard-row"
        :class="[`status-${entry.status}`, { 'is-top': index < 3 }]"
        role="listitem"
        tabindex="0"
        @click="handleUserClick(entry)"
        @keypress.enter="handleUserClick(entry)"
      >
        <div class="rank-badge" :class="{ 'is-medal': index < 3 }">
          <span v-if="index === 0" class="medal gold">🥇</span>
          <span v-else-if="index === 1" class="medal silver">🥈</span>
          <span v-else-if="index === 2" class="medal bronze">🥉</span>
          <span v-else class="rank-number">{{ index + 1 }}</span>
        </div>

        <div class="user-avatar">
          <img 
            :src="entry.avatar_url" 
            :alt="entry.name"
            @error="handleImageError"
          />
        </div>

        <div class="user-info">
          <div class="user-name">{{ entry.name }}</div>
          <div class="user-handle" v-if="entry.handle">{{ entry.handle }}</div>
        </div>

        <div class="user-stats">
          <div class="stat-main">
            <span class="stat-value">{{ formatNumber(entry.total_words) }}</span>
            <span class="stat-label">words</span>
          </div>
          <div class="stat-secondary">
            <span class="stat-percentage">{{ entry.pct_of_target }}%</span>
            <span class="stat-sublabel">of target</span>
          </div>
        </div>

        <div class="progress-container">
          <div 
            class="progress-bar" 
            role="progressbar"
            :aria-valuenow="Math.min(entry.pct_of_target, 100)"
            aria-valuemin="0"
            aria-valuemax="100"
            :aria-label="`${entry.pct_of_target}% progress towards 50k target`"
          >
            <div 
              class="progress-fill" 
              :class="`fill-${entry.status}`"
              :style="{ width: `${Math.min(entry.pct_of_target, 100)}%` }"
            ></div>
          </div>
        </div>

        <div class="status-badge">
          <span 
            class="tag" 
            :class="getStatusClass(entry.status)"
            :aria-label="`Status: ${getStatusLabel(entry.status)}`"
          >
            {{ getStatusLabel(entry.status) }}
          </span>
        </div>

        <div class="chevron-icon">
          <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
            <path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- Load more / pagination -->
    <div v-if="hasMore && !loading" class="has-text-centered mt-4">
      <button @click="handleLoadMore" class="button is-primary is-outlined">
        Load More Contributors
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import type { LeaderboardEntry, StatusBand } from '@/types';
import { STATUS_BAND_LABELS, STATUS_BAND_CLASSES } from '@/types';
import { api } from '@/api';

// Props
interface Props {
  entries?: LeaderboardEntry[];
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  entries: () => [],
  loading: false,
});

// Emits
const emit = defineEmits<{
  'user-click': [user: LeaderboardEntry];
  'load-more': [];
}>();

// State
const internalEntries = ref<LeaderboardEntry[]>([]);
const internalLoading = ref(false);
const sortBy = ref<'total_words' | 'pct_of_target'>('total_words');
const sortOrder = ref<'asc' | 'desc'>('desc');
const hasMore = ref(false);
const offset = ref(0);

// Computed
const entries = computed(() => {
  return props.entries.length > 0 ? props.entries : internalEntries.value;
});

const loading = computed(() => {
  return props.loading || internalLoading.value;
});

// Methods
async function loadLeaderboard(reset: boolean = false) {
  internalLoading.value = true;

  try {
    if (reset) {
      offset.value = 0;
    }

    const response = await api.leaderboard.get({
      limit: 50,
      offset: offset.value,
      sort: sortBy.value,
      order: sortOrder.value,
    });

    if (reset) {
      internalEntries.value = response.users;
    } else {
      internalEntries.value.push(...response.users);
    }

    hasMore.value = response.hasMore;
  } catch (error) {
    console.error('Failed to load leaderboard:', error);
  } finally {
    internalLoading.value = false;
  }
}

function handleUserClick(user: LeaderboardEntry) {
  emit('user-click', user);
}

function handleLoadMore() {
  if (props.entries.length > 0) {
    emit('load-more');
  } else {
    offset.value += 50;
    loadLeaderboard(false);
  }
}

function formatNumber(num: number): string {
  return num.toLocaleString();
}

function getStatusLabel(status: StatusBand): string {
  return STATUS_BAND_LABELS[status];
}

function getStatusClass(status: StatusBand): string {
  const baseClass = STATUS_BAND_CLASSES[status];
  return `${baseClass} status-pill`;
}

function handleImageError(event: Event) {
  const img = event.target as HTMLImageElement;
  img.src = 'https://api.dicebear.com/7.x/avataaars/svg?seed=default';
}

// Load initial data if no entries provided
onMounted(() => {
  if (props.entries.length === 0) {
    loadLeaderboard(true);
  }
});
</script>

<style lang="scss" scoped>
.leaderboard {
  background: #073642; /* Solarized dark background highlight */
  border: 1px solid #586e75; /* Solarized dark comments */
  border-radius: 8px;
  overflow: hidden;
}

.leaderboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #586e75; /* Solarized dark comments */
  background: #002b36; /* Solarized dark base background */

  .title {
    margin: 0;
    font-size: 1.25rem;
    color: #839496; /* Solarized dark text */
  }
}

.leaderboard-controls {
  .field {
    margin-bottom: 0;
  }

  .button {
    font-size: 0.75rem;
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
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.leaderboard-list {
  max-height: 700px;
  overflow-y: auto;

  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.2);
  }

  &::-webkit-scrollbar-thumb {
    background: #586e75; /* Solarized dark comments */
    border-radius: 4px;

    &:hover {
      background: #839496; /* Solarized dark text */
    }
  }
}

.leaderboard-row {
  display: grid;
  grid-template-columns: 50px 48px 1fr auto 180px 120px 40px;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #586e75; /* Solarized dark comments */
  cursor: pointer;
  transition: all 0.2s ease;
  color: #839496; /* Solarized dark text */

  &:hover {
    background: rgba(38, 139, 210, 0.1); /* Solarized dark blue with opacity */
  }

  &:focus {
    outline: 2px solid #268bd2; /* Solarized dark blue */
    outline-offset: -2px;
  }

  &.is-top {
    background: linear-gradient(90deg, rgba(181, 137, 0, 0.1) 0%, transparent 100%); /* Solarized dark yellow with opacity */
  }

  &:last-child {
    border-bottom: none;
  }

  // Zebra stripes for better readability
  &:nth-child(even):not(.is-top) {
    background: rgba(0, 0, 0, 0.1);

    &:hover {
      background: rgba(38, 139, 210, 0.1); /* Solarized dark blue with opacity */
    }
  }
}

.rank-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1rem;
  color: #586e75; /* Solarized dark comments */

  .medal {
    font-size: 1.5rem;
  }

  .rank-number {
    font-size: 0.875rem;
  }
}

.user-avatar {
  img {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: 2px solid #586e75; /* Solarized dark comments */
    object-fit: cover;
  }
}

.user-info {
  min-width: 0;
}

.user-name {
  font-weight: 600;
  font-size: 0.9375rem;
  color: #839496; /* Solarized dark text */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-handle {
  font-size: 0.8125rem;
  color: #586e75; /* Solarized dark comments */
}

.user-stats {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  text-align: right;
}

.stat-main {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 1.125rem;
  font-weight: 700;
  color: #839496; /* Solarized dark text */
  line-height: 1.2;
}

.stat-label {
  font-size: 0.6875rem;
  color: #586e75; /* Solarized dark comments */
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-secondary {
  display: flex;
  flex-direction: column;
}

.stat-percentage {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #b58900; /* Solarized dark yellow */
}

.stat-sublabel {
  font-size: 0.6875rem;
  color: #586e75; /* Solarized dark comments */
}

.progress-container {
  flex: 1;
  max-width: 180px;
}

.progress-bar {
  width: 100%;
  height: 10px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 5px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  border-radius: 5px;
  transition: width 0.4s ease;

  &.fill-ahead {
    background: #859900; /* Solarized dark green */
  }

  &.fill-on-track {
    background: #2aa198; /* Solarized dark cyan */
  }

  &.fill-at-risk {
    background: #b58900; /* Solarized dark yellow */
  }

  &.fill-behind {
    background: #dc322f; /* Solarized dark red */
  }
}

.status-badge {
  display: flex;
  justify-content: flex-end;

  .tag {
    font-size: 0.75rem;
    font-weight: 600;
    border-radius: 12px;
    padding: 0.25rem 0.75rem;
  }

  .status-pill {
    &.is-success {
      background: #859900; /* Solarized dark green */
      color: #002b36; /* Solarized dark base background */
    }

    &.is-info {
      background: #2aa198; /* Solarized dark cyan */
      color: #002b36; /* Solarized dark base background */
    }

    &.is-warning {
      background: #b58900; /* Solarized dark yellow */
      color: #002b36; /* Solarized dark base background */
    }

    &.is-danger {
      background: #dc322f; /* Solarized dark red */
      color: #002b36; /* Solarized dark base background */
    }
  }
}

.chevron-icon {
  display: flex;
  align-items: center;
  color: #586e75; /* Solarized dark comments */
  opacity: 0;
  transition: opacity 0.2s ease;

  .leaderboard-row:hover & {
    opacity: 1;
  }
}

// Mobile responsiveness
@media screen and (max-width: 1024px) {
  .leaderboard-row {
    grid-template-columns: 40px 40px 1fr auto 100px 32px;
    gap: 0.75rem;
    padding: 0.875rem 1rem;
  }

  .user-stats {
    flex-direction: column;
    align-items: flex-end;
    gap: 0.25rem;
  }

  .progress-container {
    max-width: 100px;
  }

  .status-badge {
    display: none;
  }
}

@media screen and (max-width: 768px) {
  .leaderboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .leaderboard-row {
    grid-template-columns: 32px 36px 1fr 32px;
    gap: 0.5rem;
    padding: 0.75rem;
  }

  .user-avatar img {
    width: 36px;
    height: 36px;
  }

  .user-stats,
  .progress-container,
  .status-badge {
    display: none;
  }

  .user-name {
    font-size: 0.875rem;
  }

  .user-handle {
    font-size: 0.75rem;
  }
}
</style>
