<template>
  <div class="login-page">
    <div class="container">
      <div class="columns is-centered">
        <div class="column is-5-tablet is-4-desktop">
          <div class="box">
            <h1 class="title has-text-centered">Login to StoryFlow</h1>
            
            <div v-if="error" class="notification is-danger">
              <button class="delete" @click="clearError"></button>
              {{ error }}
            </div>

            <form @submit.prevent="handleLogin">
              <div class="field">
                <label class="label">Username or Email</label>
                <div class="control has-icons-left">
                  <input
                    v-model="username"
                    class="input"
                    type="text"
                    placeholder="Enter username or email"
                    required
                    :disabled="loading"
                  />
                  <span class="icon is-small is-left">
                    <i class="fas fa-user"></i>
                  </span>
                </div>
              </div>

              <div class="field">
                <label class="label">Password</label>
                <div class="control has-icons-left">
                  <input
                    v-model="password"
                    class="input"
                    type="password"
                    placeholder="Enter password"
                    required
                    :disabled="loading"
                  />
                  <span class="icon is-small is-left">
                    <i class="fas fa-lock"></i>
                  </span>
                </div>
              </div>

              <div class="field">
                <div class="control">
                  <button
                    class="button is-primary is-fullwidth"
                    type="submit"
                    :class="{ 'is-loading': loading }"
                    :disabled="loading"
                  >
                    Login
                  </button>
                </div>
              </div>
            </form>

            <div class="has-text-centered mt-4">
              <p>
                Don't have an account?
                <router-link to="/register" class="has-text-primary">
                  Register here
                </router-link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const username = ref('');
const password = ref('');
const loading = ref(false);
const error = ref<string | null>(null);

async function handleLogin() {
  if (!username.value || !password.value) {
    error.value = 'Please fill in all fields';
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    await authStore.login({
      username: username.value,
      password: password.value,
    });

    // Redirect to dashboard after successful login
    const redirectTo = router.currentRoute.value.query.redirect as string || '/dashboard';
    router.push(redirectTo);
  } catch (err: any) {
    error.value = err.message || 'Login failed. Please try again.';
  } finally {
    loading.value = false;
  }
}

function clearError() {
  error.value = null;
}
</script>

<style scoped lang="scss">
@import '@/styles/tokens.scss';

.login-page {
  background-color: var(--color-background-light);
  min-height: 100vh;
  display: flex;
  align-items: center;
}

.box {
  background-color: var(--color-background-light-panel);
  border: 1px solid var(--color-border-light);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  border-radius: 8px;
}

.title {
  color: var(--color-text-primary);
  font-weight: 600;
}

.label {
  color: var(--color-text-secondary);
  font-weight: 500;
}

.input {
  background-color: var(--color-background-light-input);
  border-color: var(--color-border-light);
  color: var(--color-text-primary);

  &::placeholder {
    color: var(--color-text-placeholder);
  }

  &:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 0.125em rgba(var(--color-primary-rgb), 0.25);
  }
}

.button.is-primary {
  background-color: var(--color-primary);
  font-weight: bold;

  &:hover {
    background-color: var(--color-primary-hover);
  }
}

.has-text-primary {
  color: var(--color-primary) !important;

  &:hover {
    text-decoration: underline;
  }
}
</style>

