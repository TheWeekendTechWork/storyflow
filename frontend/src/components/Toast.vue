<template>
  <div class="toast-container" aria-live="polite">
    <transition-group name="toast" tag="div">
      <div v-for="t in toasts" :key="t.id" :class="['toast', `is-${t.type}`]">
        <div class="toast-message">{{ t.message }}</div>
        <button class="toast-close" @click="remove(t.id)">×</button>
      </div>
    </transition-group>
  </div>
</template>

<script setup lang="ts">
import { toasts, removeToast } from '@/utils/toast';

const remove = (id: number) => removeToast(id);
</script>

<style scoped>
.toast-container {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.toast-enter-active, .toast-leave-active {
  transition: all 200ms ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

.toast {
  min-width: 220px;
  max-width: 420px;
  padding: 12px 14px;
  border-radius: 8px;
  color: #fff;
  box-shadow: 0 6px 18px rgba(0,0,0,0.35);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.toast .toast-message {
  flex: 1;
  margin-right: 8px;
}

.toast-close {
  background: transparent;
  border: none;
  color: rgba(255,255,255,0.9);
  font-size: 16px;
  cursor: pointer;
}

.is-success { background: #2ecc71; }
.is-error { background: #e74c3c; }
.is-warning { background: #f39c12; }
.is-info { background: #3498db; }
</style>
