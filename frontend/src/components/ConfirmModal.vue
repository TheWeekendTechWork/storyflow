<template>
  <div v-if="currentConfirm.options" class="confirm-overlay">
    <div class="confirm-card">
      <h3 class="confirm-title">{{ currentConfirm.options.title || 'Confirm' }}</h3>
      <div class="confirm-body">{{ currentConfirm.options.message }}</div>
      <div class="confirm-actions">
        <button class="button is-danger" @click="onCancel">{{ currentConfirm.options.cancelText || 'Cancel' }}</button>
        <button class="button is-primary" @click="onConfirm">{{ currentConfirm.options.confirmText || 'OK' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { currentConfirm, resolveConfirm } from '@/utils/confirm';

const onConfirm = () => resolveConfirm(true);
const onCancel = () => resolveConfirm(false);
</script>

<style scoped>
.confirm-overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.5);
  z-index: 10000;
}
.confirm-card {
  background: #002b36;
  padding: 1.25rem;
  border-radius: 8px;
  border: 1px solid #586e75;
  width: 90%;
  max-width: 480px;
  color: #839496;
}
.confirm-title {
  margin: 0 0 0.5rem 0;
}
.confirm-body {
  margin-bottom: 1rem;
}
.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
