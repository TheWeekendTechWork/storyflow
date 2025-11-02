<template>
  <div id="app">
    <Navbar />
    <router-view />
    <Toast />
    <ConfirmModal />
  </div>
</template>

<script>
import Toast from '@/components/Toast.vue';
import ConfirmModal from '@/components/ConfirmModal.vue';
import Navbar from '@/components/Navbar.vue';

export default {
  name: 'App',
  components: { Toast, ConfirmModal, Navbar },
}
</script>

<style lang="scss">
@import "@/styles/variables.scss";

* {
  box-sizing: border-box;
}
#app {
  padding-top: 64px; /* Offset for fixed navbar */
}
body, #app {
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  background: var(--color-bg-primary);
  color: var(--color-text-primary);
  font-size: 14px;
  line-height: 1.6;
  letter-spacing: 0.5px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  min-height: 100vh;
  margin: 0;
  transition: background 0.2s, color 0.2s;
}
</style>
