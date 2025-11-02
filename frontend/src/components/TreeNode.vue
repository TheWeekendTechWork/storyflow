<template>
  <div class="tree-node" :class="`level-${level}`">
    <div class="node-content">
      <div class="node-box" :class="nodeBoxClass">
        <div class="node-header">
          <span class="node-type-badge" :class="node.story_type">
            {{ node.story_type === 'root' ? 'Root' : 'Branch' }}
          </span>
          <span class="node-status-badge" :class="`status-${node.status}`">
            {{ formatStatus(node.status) }}
          </span>
        </div>
        <h4 class="node-title">{{ node.story_title }}</h4>
        <div class="node-meta">
          <span class="meta-item">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z"/>
            </svg>
            {{ node.created_by }}
          </span>
          <span class="meta-item">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3.797a1.5 1.5 0 0 1 1.06.44l.415.413A.5.5 0 0 0 8.126 2H11.5A1.5 1.5 0 0 1 13 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 1 12.5v-10z"/>
            </svg>
            {{ formatNumber(node.total_words) }} words
          </span>
          <span v-if="node.branch_count > 0" class="meta-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z"/>
            </svg>
            {{ node.branch_count }} branch{{ node.branch_count !== 1 ? 'es' : '' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Branches -->
    <div v-if="node.branches && node.branches.length > 0" class="branches-container">
      <div class="branch-connector"></div>
      <div class="branches-list">
        <TreeNode 
          v-for="branch in node.branches" 
          :key="branch.id" 
          :node="branch" 
          :level="level + 1"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import type { StoryTree } from '@/types';

// Props
interface Props {
  node: StoryTree;
  level: number;
}

const props = defineProps<Props>();

// Computed
const nodeBoxClass = computed(() => {
  return {
    'is-root': props.node.story_type === 'root',
    'is-branch': props.node.story_type === 'branch',
  };
});

// Methods
function formatStatus(status: string): string {
  const statusMap: Record<string, string> = {
    draft: 'Draft',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    defunct: 'Defunct',
  };
  return statusMap[status] || status;
}

function formatNumber(num: number): string {
  return new Intl.NumberFormat().format(num);
}
</script>

<style scoped lang="scss">
.tree-node {
  position: relative;
  display: flex;
  flex-direction: column;
  margin: 1rem 0;

  &.level-0 {
    margin-left: 0;
  }

  &.level-1, &.level-2, &.level-3, &.level-4, &.level-5 {
    margin-left: 3rem;
  }
}

.node-content {
  position: relative;
  z-index: 1;
}

.node-box {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1rem;
  min-width: 280px;
  max-width: 350px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
  }

  &.is-root {
    background: linear-gradient(135deg, #fff9e6 0%, #fff 100%);
    border-color: #ffd700;
    border-width: 3px;
  }

  &.is-branch {
    background: linear-gradient(135deg, #e6f3ff 0%, #fff 100%);
    border-color: #4a90e2;
  }
}

.node-header {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.node-type-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;

  &.root {
    background: #ffd700;
    color: #8b6914;
  }

  &.branch {
    background: #4a90e2;
    color: white;
  }
}

.node-status-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;

  &.status-draft {
    background: #f0f0f0;
    color: #666;
  }

  &.status-in_progress {
    background: #e3f2fd;
    color: #1976d2;
  }

  &.status-completed {
    background: #e8f5e9;
    color: #388e3c;
  }

  &.status-cancelled {
    background: #ffebee;
    color: #c62828;
  }

  &.status-defunct {
    background: #f5f5f5;
    color: #9e9e9e;
  }
}

.node-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 0.75rem 0;
  word-wrap: break-word;
}

.node-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  color: #666;

  svg {
    opacity: 0.7;
  }
}

.branches-container {
  position: relative;
  margin-top: 1rem;
}

.branch-connector {
  position: absolute;
  left: -1.5rem;
  top: 0;
  width: 2px;
  height: 100%;
  background: linear-gradient(180deg, #4a90e2 0%, transparent 100%);
}

.branches-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

// Responsive
@media (max-width: 768px) {
  .tree-node {
    &.level-1, &.level-2, &.level-3, &.level-4, &.level-5 {
      margin-left: 1.5rem;
    }
  }

  .node-box {
    min-width: 240px;
    max-width: 100%;
  }
}
</style>
