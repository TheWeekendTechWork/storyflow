<template>
  <div class="text-reader-area">
    <pre class="typewriter-text">
      <span v-for="(line, idx) in lines" :key="idx" :class="{'active-line': idx === activeLine}">
        {{ line }}<span v-if="idx === activeLine" class="typewriter-cursor"></span>
      </span>
    </pre>
  </div>
</template>

<script setup>
import { ref } from 'vue';
const lines = ref([
  'Once upon a midnight dreary, while I pondered, weak and weary,',
  'Over many a quaint and curious volume of forgotten lore—',
  'While I nodded, nearly napping, suddenly there came a tapping,',
  'As of some one gently rapping, rapping at my chamber door.'
]);
const activeLine = ref(2); // Example: highlight line 3
</script>

<style scoped lang="scss">

.text-reader-area {
  background: #18181B;
  border-radius: 12px;
  box-shadow: 0 0 12px rgba(0,0,0,0.5);
  padding: 20px;
  margin: 24px 0;
  min-height: 180px;
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  font-size: 16px;
  color: var(--color-text-primary);
  line-height: 1.6;
  letter-spacing: 0.5px;
  position: relative;
  overflow-x: auto;
  backdrop-filter: blur(2px);
}
.typewriter-text {
  margin: 0;
  white-space: pre-line;
}
.active-line {
  background: #202025;
  border-radius: 4px;
}
.typewriter-cursor {
  display: inline-block;
  width: 2px;
  height: 1.2em;
  background: var(--color-accent);
  animation: blink 1s steps(1) infinite;
  vertical-align: bottom;
}
@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}
</style>
