<template>
  <div class="top-kpi-bar">
    <div class="columns is-multiline">
      <!-- KPI Card 1: Total Stories -->
      <div class="column is-3-desktop is-6-tablet">
        <div class="kpi-card kpi-ahead" role="region" aria-label="Total Stories">
          <div class="kpi-content">
            <div class="kpi-value">{{ formatNumber(summary.total_stories || 0) }}</div>
            <div class="kpi-label">Total Stories</div>
            <div class="kpi-subtitle">
              Unique stories written
            </div>
          </div>
        </div>
      </div>

      <!-- KPI Card 2: Total Words -->
      <div class="column is-3-desktop is-6-tablet">
        <div class="kpi-card kpi-primary" role="region" aria-label="Total Words">
          <div class="kpi-content">
            <div class="kpi-value">{{ formatNumber(summary.total_words) }}</div>
            <div class="kpi-label">Total Words</div>
            <div class="kpi-subtitle">
              Across all stories
            </div>
          </div>
        </div>
      </div>

      <!-- KPI Card 3: Stories Completed & 50k Words -->
      <div class="column is-3-desktop is-6-tablet">
        <div class="kpi-card kpi-success" role="region" aria-label="Stories Completed & 50k Words">
          <div class="kpi-content">
            <div class="kpi-value">{{ summary.completion_percentage || 0 }}%</div>
            <div class="kpi-label">Stories Completed & 50k Words</div>
            <div class="kpi-subtitle">
              Achievement rate
            </div>
          </div>
        </div>
      </div>

      <!-- KPI Card 4: Active Texts -->
      <div class="column is-3-desktop is-6-tablet">
        <div class="kpi-card kpi-info" role="region" aria-label="Active Texts">
          <div class="kpi-content">
            <div class="kpi-value">{{ summary.active_texts_count || 0 }}</div>
            <div class="kpi-label">Active Texts</div>
            <div class="kpi-subtitle">
              In progress stories
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { Summary } from '@/types';

// Props
interface Props {
  summary: Summary;
  loading?: boolean;
}

withDefaults(defineProps<Props>(), {
  loading: false,
});

// Computed values

/**
 * Format large numbers with commas
 */
function formatNumber(num: number): string {
  return num.toLocaleString();
}
</script>

<style lang="scss" scoped>
.top-kpi-bar {
  margin-bottom: 2rem;
}

.kpi-card {
  background: #073642; /* Solarized dark background highlight */
  border-radius: 8px;
  padding: 1.5rem;
  height: 100%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  border-left: 4px solid transparent;
  border: 1px solid #586e75; /* Solarized dark comments */

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.4);
    background: #002b36; /* Solarized dark base background on hover */
  }

  &.kpi-ahead {
    border-left-color: #859900; /* Solarized dark green */
    background: linear-gradient(135deg, rgba(133, 153, 0, 0.1) 0%, #073642 100%);
  }

  &.kpi-primary {
    border-left-color: #268bd2; /* Solarized dark blue */
    background: linear-gradient(135deg, rgba(38, 139, 210, 0.1) 0%, #073642 100%);
  }

  &.kpi-success {
    border-left-color: #2aa198; /* Solarized dark cyan */
    background: linear-gradient(135deg, rgba(42, 161, 152, 0.1) 0%, #073642 100%);
  }

  &.kpi-info {
    border-left-color: #b58900; /* Solarized dark yellow */
    background: linear-gradient(135deg, rgba(181, 137, 0, 0.1) 0%, #073642 100%);
  }
}

.kpi-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.kpi-value {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  color: #839496; /* Solarized dark text */
  margin-bottom: 0.5rem;

  @media screen and (max-width: 768px) {
    font-size: 2rem;
  }
}

.kpi-label {
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #586e75; /* Solarized dark comments */
  margin-bottom: 0.25rem;
}

.kpi-subtitle {
  font-size: 0.75rem;
  color: #586e75; /* Solarized dark comments */
  margin-top: 0.25rem;
}

// Loading state
.top-kpi-bar[aria-busy="true"] {
  .kpi-card {
    opacity: 0.6;
    pointer-events: none;
  }
}
</style>
