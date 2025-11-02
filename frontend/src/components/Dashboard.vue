<template>
  <section class="section dashboard-section">
    <div class="container">
      <h1 class="title mb-5">Dashboard</h1>
      <div class="columns is-multiline">
        <div class="column is-one-third" v-for="n in 3" :key="n">
          <div class="card dashboard-card frosted">
            <div class="card-content">
              <h3 class="subtitle">Card {{ n }}</h3>
              <p class="has-text-secondary">Some quick info or stats here.</p>
            </div>
          </div>
        </div>
      </div>
      <div class="mt-6">
        <ThemedTable />
      </div>
    </div>
  </section>
</template>

<script setup>
import ThemedTable from './ThemedTable.vue';
</script>

<style scoped lang="scss">

.dashboard-section {
  background: var(--color-bg-primary);
  min-height: 100vh;
  padding: 32px 24px;
}
.dashboard-card {
  background: var(--color-card);
  border-radius: 12px;
  border: 1.5px solid var(--color-border);
  box-shadow: 0 0 12px rgba(0,0,0,0.5);
  min-height: 160px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  margin-bottom: 16px;
  backdrop-filter: blur(2px);
}
h1.title {
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  font-size: 32px;
  font-weight: 700;
  color: var(--color-accent);
  letter-spacing: 0.5px;
  margin-bottom: 24px;
  line-height: 1.2;
}
.subtitle {
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  font-size: 20px;
  font-weight: 600;
  color: var(--color-accent-alt);
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}
.has-text-secondary {
  color: var(--color-text-secondary);
  font-size: 14px;
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
}
.columns.is-multiline {
  gap: 16px;
}
.mt-6 {
  margin-top: 32px;
}
</style>
