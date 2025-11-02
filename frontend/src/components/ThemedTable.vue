<template>
  <div class="themed-table-wrapper">
    <table class="table is-fullwidth themed-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Status</th>
          <th>Progress</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.name">
          <td>{{ row.name }}</td>
          <td>{{ row.status }}</td>
          <td>{{ row.progress }}%</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
const rows = [
  { name: 'Story Alpha', status: 'Active', progress: 80 },
  { name: 'Story Beta', status: 'Draft', progress: 45 },
  { name: 'Story Gamma', status: 'Completed', progress: 100 },
  { name: 'Story Delta', status: 'Active', progress: 60 },
];
</script>

<style scoped lang="scss">

.themed-table-wrapper {
  background: var(--color-card);
  border-radius: 12px;
  box-shadow: 0 0 12px rgba(0,0,0,0.5);
  padding: 20px;
  margin-bottom: 24px;
  overflow-x: auto;
  backdrop-filter: blur(2px);
}
.table {
  background: transparent;
  color: var(--color-text-primary);
  border-radius: 8px;
  overflow: hidden;
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  font-size: 14px;
  box-shadow: none;
}
.table thead {
  border-bottom: 2px solid var(--color-border);
}
.table th {
  color: var(--color-accent-alt);
  background: var(--color-bg-secondary);
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  text-transform: uppercase;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  padding: 10px 8px;
}
.table td {
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  font-size: 14px;
  color: var(--color-text-primary);
  padding: 10px 8px;
}
.table tbody tr:nth-child(even) {
  background: #151518;
}
.table tbody tr:nth-child(odd) {
  background: #18181B;
}
.table tr {
  transition: background 0.18s;
}
.table tr:hover {
  background: #202025;
}
</style>
