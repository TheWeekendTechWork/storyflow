<template>
  <div class="register-page">
    <div class="container">
      <div class="columns is-centered">
        <div class="column is-5-tablet is-4-desktop">
          <div class="box">
            <h1 class="title has-text-centered">Join StoryFlow</h1>
            
            <div v-if="error" class="notification is-danger">
              <button class="delete" @click="clearError"></button>
              {{ error }}
            </div>

            <form @submit.prevent="handleRegister">
              <div class="field">
                <label class="label">Username</label>
                <div class="control has-icons-left">
                  <input
                    v-model="username"
                    class="input"
                    type="text"
                    placeholder="Choose a username"
                    required
                    minlength="3"
                    maxlength="30"
                    pattern="[a-zA-Z0-9_-]+"
                    :disabled="loading"
                  />
                  <span class="icon is-small is-left">
                    <i class="fas fa-user"></i>
                  </span>
                </div>
                <p class="help">3-30 characters, letters, numbers, underscore, and dash only</p>
              </div>

              <div class="field">
                <label class="label">Display Name</label>
                <div class="control has-icons-left">
                  <input
                    v-model="displayName"
                    class="input"
                    type="text"
                    placeholder="Your display name"
                    required
                    :disabled="loading"
                  />
                  <span class="icon is-small is-left">
                    <i class="fas fa-id-card"></i>
                  </span>
                </div>
              </div>

              <div class="field">
                <label class="label">Email</label>
                <div class="control has-icons-left">
                  <input
                    v-model="email"
                    class="input"
                    type="email"
                    placeholder="your@email.com"
                    required
                    :disabled="loading"
                  />
                  <span class="icon is-small is-left">
                    <i class="fas fa-envelope"></i>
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
                    placeholder="Choose a strong password"
                    required
                    minlength="6"
                    :disabled="loading"
                  />
                  <span class="icon is-small is-left">
                    <i class="fas fa-lock"></i>
                  </span>
                </div>
                <p class="help">At least 6 characters</p>
              </div>

              <div class="field">
                <label class="label">Confirm Password</label>
                <div class="control has-icons-left">
                  <input
                    v-model="confirmPassword"
                    class="input"
                    type="password"
                    placeholder="Confirm your password"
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
                    Create Account
                  </button>
                </div>
              </div>
            </form>

            <div class="has-text-centered mt-4">
              <p>
                Already have an account?
                <router-link to="/login" class="has-text-primary">
                  Login here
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
const displayName = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const error = ref<string | null>(null);

async function handleRegister() {
  error.value = null;

  // Validation
  if (!username.value || !email.value || !password.value || !displayName.value) {
    error.value = 'Please fill in all fields';
    return;
  }

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match';
    return;
  }

  if (password.value.length < 6) {
    error.value = 'Password must be at least 6 characters';
    return;
  }

  loading.value = true;

  try {
    await authStore.register({
      username: username.value,
      email: email.value,
      password: password.value,
      displayName: displayName.value,
    });

    // Redirect to dashboard after successful registration
    router.push('/dashboard');
  } catch (err: any) {
    error.value = err.message || 'Registration failed. Please try again.';
  } finally {
    loading.value = false;
  }
}

function clearError() {
  error.value = null;
}
</script>

<style scoped>
@import '@/styles/tokens.scss';

.register-page {
  background-color: var(--color-background-light);
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: 2rem 0;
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

.help {
  color: var(--color-text-tertiary);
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

