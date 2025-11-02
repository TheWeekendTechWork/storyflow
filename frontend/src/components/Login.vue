<template>
  <section class="section is-flex is-justify-content-center is-align-items-center login-section">
    <div class="card login-card frosted">
      <div class="card-content">
        <h2 class="title has-text-centered">Sign In</h2>
        <form @submit.prevent="onLogin">
          <div class="field">
            <label class="label">Email</label>
            <div class="control">
              <input class="input" type="email" v-model="email" required autocomplete="username" />
            </div>
          </div>
          <div class="field">
            <label class="label">Password</label>
            <div class="control">
              <input class="input" type="password" v-model="password" required autocomplete="current-password" />
            </div>
          </div>
          <div class="field mt-5">
            <button class="button is-primary is-fullwidth" type="submit">Login</button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue';
const email = ref('');
const password = ref('');
const onLogin = () => {
  // Implement login logic
};
</script>

<style scoped lang="scss">

.login-section {
  min-height: 100vh;
  background: var(--color-bg-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.login-card {
  min-width: 340px;
  background: var(--color-card);
  box-shadow: 0 0 12px rgba(0,0,0,0.5), 0 0 0 2px var(--color-accent);
  border-radius: 12px;
  border: 1.5px solid var(--color-border);
  padding: 32px 24px 24px 24px;
  backdrop-filter: blur(3px);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.card-content {
  padding: 0;
  width: 100%;
}
h2.title {
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  font-size: 28px;
  font-weight: 700;
  color: var(--color-accent);
  letter-spacing: 0.5px;
  margin-bottom: 24px;
  text-align: center;
  line-height: 1.2;
}
.label {
  color: var(--color-text-secondary);
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  font-size: 15px;
  letter-spacing: 0.5px;
}
input.input {
  background: var(--color-input-bg);
  border: 1.5px solid var(--color-border);
  color: var(--color-text-primary);
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  font-size: 16px;
  letter-spacing: 0.5px;
  border-radius: 6px;
  transition: border 0.18s, box-shadow 0.18s;
  padding: 10px 12px;
}
input.input:focus {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 2px var(--color-accent);
  outline: none;
}
.button.is-primary {
  background: var(--color-accent);
  color: #fff;
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  font-size: 16px;
  font-weight: 700;
  border-radius: 6px;
  border: none;
  box-shadow: 0 0 0 rgba(0,191,166,0);
  transition: background 0.18s, box-shadow 0.18s, transform 0.18s;
  margin-top: 8px;
}
.button.is-primary:hover {
  background: lighten(#00BFA6, 8%);
  box-shadow: 0 0 8px 0 #00BFA6;
  transform: translateY(-2px) scale(1.03);
}
.button.is-primary:focus {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
.field {
  margin-bottom: 20px;
}
.mt-5 {
  margin-top: 24px;
}
</style>
