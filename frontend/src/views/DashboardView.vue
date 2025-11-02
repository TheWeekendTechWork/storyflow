<template>
  <div class="dashboard-view">

    <!-- KPI Cards -->
    <div class="dashboard-section">
      <div class="container">
        <TopKPIBar :summary="summary" :loading="summaryLoading" />
      </div>
    </div>

    <!-- Main Content: Leaderboard + Mini Tabs -->
    <div class="dashboard-section">
      <div class="container">
        <div class="columns">
          <!-- Leaderboard (Left/Main Column) -->
          <div class="column is-8-desktop is-12-tablet">
            <Leaderboard 
              :entries="leaderboard" 
              :loading="leaderboardLoading"
              @user-click="handleUserClick"
              @load-more="loadMoreLeaderboard"
            />
          </div>

          <!-- Mini Tabs (Right Column) -->
          <div class="column is-4-desktop is-12-tablet">
            <MiniTabs 
              :active-tab="activeTab"
              @tab-change="handleTabChange"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- User Detail Modal (if needed) -->
    <div class="modal" :class="{ 'is-active': selectedUser !== null }">
      <div class="modal-background" @click="closeUserModal"></div>
      <div class="modal-card">
        <header class="modal-card-head">
          <p class="modal-card-title">{{ selectedUser?.name }}</p>
          <button class="delete" aria-label="close" @click="closeUserModal"></button>
        </header>
        <section class="modal-card-body" v-if="selectedUser">
          <div class="user-detail-content">
            <div class="user-detail-header">
              <img :src="selectedUser.avatar_url" :alt="selectedUser.name" class="user-detail-avatar" />
              <div>
                <h3 class="title is-4">{{ selectedUser.name }}</h3>
                <p class="subtitle is-6" v-if="selectedUser.handle">{{ selectedUser.handle }}</p>
              </div>
            </div>

            <div class="user-detail-stats">
              <div class="stat-box">
                <div class="stat-value">{{ formatNumber(selectedUser.total_words) }}</div>
                <div class="stat-label">Total Words</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">{{ selectedUser.pct_of_target }}%</div>
                <div class="stat-label">Of Target</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">{{ selectedUser.active_texts_count || 0 }}</div>
                <div class="stat-label">Active Texts</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">{{ formatNumber(selectedUser.last_7_day_words || 0) }}</div>
                <div class="stat-label">Last 7 Days</div>
              </div>
            </div>

            <div class="user-detail-status">
              <span class="tag is-large" :class="getStatusClass(selectedUser.status)">
                {{ getStatusLabel(selectedUser.status) }}
              </span>
            </div>
          </div>
        </section>
        <footer class="modal-card-foot">
          <button class="button" @click="closeUserModal">Close</button>
        </footer>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import type { Summary, LeaderboardEntry, TextStatus, StatusBand } from '@/types';
import { STATUS_BAND_LABELS, STATUS_BAND_CLASSES } from '@/types';
import { PROJECT_TARGET_WORDS } from '@/config';
import { api } from '@/api';
import TopKPIBar from '@/components/dashboard/TopKPIBar.vue';
import Leaderboard from '@/components/dashboard/Leaderboard.vue';
import MiniTabs from '@/components/dashboard/MiniTabs.vue';

// Router and Auth
const router = useRouter();
const authStore = useAuthStore();

// State
const summary = ref<Summary>({
  project: { id: 1, name: 'StoryFlow Collective', target_words: PROJECT_TARGET_WORDS },
  total_words: 0,
  pct_of_target: 0,
  top_users: [],
  active_texts_count: 0,
  total_contributors: 0,
});

const leaderboard = ref<LeaderboardEntry[]>([]);
const activeTab = ref<TextStatus>('in_progress');
const selectedUser = ref<LeaderboardEntry | null>(null);

const summaryLoading = ref(false);
const leaderboardLoading = ref(false);

const filters = ref({
  dateRange: 'all',
});

// Computed
const hasActiveFilters = computed(() => {
  return filters.value.dateRange !== 'all';
});

// Methods
async function loadSummary() {
  summaryLoading.value = true;
  try {
    const data = await api.summary.get();
    summary.value = data;
  } catch (error) {
    console.error('Failed to load summary:', error);
  } finally {
    summaryLoading.value = false;
  }
}

async function loadLeaderboard() {
  leaderboardLoading.value = true;
  try {
    const response = await api.leaderboard.get({ limit: 50 });
    leaderboard.value = response.users;
  } catch (error) {
    console.error('Failed to load leaderboard:', error);
  } finally {
    leaderboardLoading.value = false;
  }
}

function handleUserClick(user: LeaderboardEntry) {
  selectedUser.value = user;
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
}

function closeUserModal() {
  selectedUser.value = null;
}

function handleTabChange(tab: TextStatus) {
  activeTab.value = tab;
}

function loadMoreLeaderboard() {
  console.log('Load more leaderboard');
  // Implement pagination if needed
}

function applyFilters() {
  console.log('Applying filters:', filters.value);
  // Implement filtering logic
  // Reload data with filters
  loadSummary();
  loadLeaderboard();
}

function clearFilters() {
  filters.value = {
    dateRange: 'all',
  };
  applyFilters();
}

function formatNumber(num: number): string {
  return num.toLocaleString();
}

function getStatusLabel(status: StatusBand): string {
  return STATUS_BAND_LABELS[status];
}

function getStatusClass(status: StatusBand): string {
  return STATUS_BAND_CLASSES[status];
}

// Load initial data
onMounted(() => {
  loadSummary();
  loadLeaderboard();
});
</script>

<style lang="scss" scoped>
@import '@/styles/tokens.scss';

.dashboard-view {
  min-height: 100vh;
  background: var(--solarized-base03);
  color: var(--solarized-base0);
}

.dashboard-header {
  background: var(--solarized-base02);
  border-bottom: 1px solid var(--solarized-base01);
  padding: 1.5rem 0 1rem 0;
  margin-bottom: 2rem;

  .title {
    margin-bottom: 0;
    color: var(--solarized-base0);
  }

  .icon-text {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
}

.data-source-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  color: var(--text-muted);
  cursor: pointer;

  input[type="checkbox"] {
    margin-right: 0.5rem;
  }

  .toggle-label {
    font-size: 0.875rem;
    transition: color 0.2s ease;
  }

}

.filters-bar {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--solarized-base01);
}

.dashboard-section {
  margin-bottom: 2rem;
}

// User Detail Modal
.user-detail-content {
  padding: 1rem 0;
  color: var(--solarized-base0);
}

.user-detail-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--solarized-base01);
}

.user-detail-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid var(--solarized-base01);
}

.user-detail-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-box {
  text-align: center;
  padding: 1rem;
  background: var(--solarized-base02);
  border-radius: 8px;
  border: 1px solid var(--solarized-base01);
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--solarized-yellow);
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.75rem;
  color: var(--solarized-base01);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.user-detail-status {
  display: flex;
  justify-content: center;
}

// Responsive adjustments
@media screen and (max-width: 768px) {
  .dashboard-header {
    padding: 1rem 0;

    .level {
      display: block;
    }

    .level-left,
    .level-right {
      display: block;
      margin-bottom: 0.75rem;
    }

    .title {
      font-size: 1.5rem;
    }
  }

  .filters-bar {
    .field {
      flex-direction: column;

      .control {
        width: 100%;
        margin-bottom: 0.5rem;

        select,
        button {
          width: 100%;
        }
      }
    }
  }

  .dashboard-section {
    margin-bottom: 1rem;
  }

  .columns {
    display: flex;
    flex-direction: column-reverse;

    .column {
      margin-bottom: 1rem;
    }
  }
}
</style>
