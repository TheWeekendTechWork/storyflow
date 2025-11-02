<template>
  <nav class="navbar navbar-dark-glass" role="navigation" aria-label="main navigation">
    <div class="navbar-brand">
      <router-link to="/" class="navbar-item app-logo vibgyor-logo" title="Go to Home">
        <span class="logo-text vibgyor-animated">StoryFlow</span>
      </router-link>
      <a role="button" class="navbar-burger" :class="{ 'is-active': mobileMenu }" aria-label="menu" aria-expanded="false" @click="mobileMenu = !mobileMenu">
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
      </a>
    </div>
    <div :class="['navbar-menu', { 'is-active': mobileMenu }]">
      <div class="navbar-end">
        <router-link to="/editor" class="navbar-item nav-link" :class="{ 'is-active': isActive('/editor') }" @click="mobileMenu = false" title="Write a new story">
          <span class="nav-label">Write Story</span>
        </router-link>
        <template v-if="!isAuthenticated">
          <router-link to="/login" class="navbar-item nav-link" :class="{ 'is-active': isActive('/login') }" @click="mobileMenu = false" title="Login to your account">
            <span class="nav-label">Login</span>
          </router-link>
          <router-link to="/register" class="navbar-item nav-link" :class="{ 'is-active': isActive('/register') }" @click="mobileMenu = false" title="Register a new account">
            <span class="nav-label">Register</span>
          </router-link>
        </template>
        <template v-else>
          <router-link to="/reader" class="navbar-item nav-link" :class="{ 'is-active': isActive('/reader') }" @click="mobileMenu = false" title="Read published stories">
            <span class="nav-label">Read Stories</span>
          </router-link>
          <router-link to="/branches" class="navbar-item nav-link" :class="{ 'is-active': isActive('/branches') }" @click="mobileMenu = false" title="View story branches">
            <span class="nav-label">View Branches</span>
          </router-link>
          <div class="navbar-item nav-link user-dropdown" tabindex="0" :title="user?.username || user?.email || 'User profile'">
            <span class="nav-label">{{ user?.username || user?.email || 'User' }}</span>
            <button class="logout-btn" @click="onLoginLogout" title="Logout from your account">
              <span class="nav-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              </span>
              <span class="nav-label">Logout</span>
            </button>
          </div>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useAuthStore } from '@/stores/auth';

const mobileMenu = ref(false);
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { isAuthenticated, user } = storeToRefs(authStore);

const isActive = (to) => route.path.startsWith(to);

function onLoginLogout() {
  if (isAuthenticated.value) {
    authStore.logout();
    router.push('/');
  } else {
    router.push('/login');
  }
}
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.navbar-dark-glass {
  background: rgba(24, 24, 27, 0.85);
  backdrop-filter: blur(8px);
  box-shadow: 0 2px 12px rgba(0,0,0,0.3);
  border-bottom: 1px solid rgba(255,255,255,0.05);
  height: 64px;
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  z-index: 100;
  padding: 0 16px;
  display: flex;
  align-items: center;
  font-family: 'IBM Plex Mono', 'Fira Code', monospace;
  font-size: 15px;
  letter-spacing: 0.5px;
  color: var(--color-text-primary);
  user-select: none;
  .navbar-brand {
    display: flex;
    align-items: center;
    .app-logo {
      display: flex;
      align-items: center;
      font-weight: 700;
      font-size: 32px;
      letter-spacing: 2px;
      text-transform: uppercase;
      font-family: 'IBM Plex Mono', 'Fira Code', monospace;
      background: none;
      border: none;
      .logo-text.vibgyor-animated {
        background: linear-gradient(90deg, red, orange, yellow, green, blue, indigo, violet, red 100%);
        background-size: 200% auto;
        background-clip: text;
        -webkit-background-clip: text;
        color: transparent;
        -webkit-text-fill-color: transparent;
        animation: vibgyor-move 3s linear infinite, sparkle 2s infinite;
        position: relative;
      }
    }
    .navbar-burger {
@keyframes vibgyor-move {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 100% 50%;
  }
}

@keyframes sparkle {
  0%, 100% {
    filter: drop-shadow(0 0 0px #fff) brightness(1);
  }
  10% {
    filter: drop-shadow(0 0 6px #fff) brightness(1.2);
  }
  20% {
    filter: drop-shadow(0 0 12px #fff) brightness(1.4);
  }
  30% {
    filter: drop-shadow(0 0 6px #fff) brightness(1.2);
  }
  40%, 90% {
    filter: drop-shadow(0 0 0px #fff) brightness(1);
  }
}
      display: none;
      margin-left: 16px;
      background: none;
      border: none;
      outline: none;
      cursor: pointer;
      span {
        display: block;
        width: 22px;
        height: 3px;
        margin: 4px 0;
        background: #A1A1AA;
        border-radius: 2px;
        transition: background 0.2s;
      }
      &.is-active span {
        background: var(--color-accent);
      }
    }
  }
  .navbar-menu {
    flex: 1;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    background: none;
    box-shadow: none;
    .navbar-end {
      display: flex;
      align-items: center;
      gap: 20px;
      height: 64px;
      > * {
        display: flex;
        align-items: center;
        height: 64px;
      }
      .navbar-item {
        color: var(--color-text-primary);
        font-family: 'IBM Plex Mono', 'Fira Code', monospace;
        font-size: 15px;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        background: none;
        border: none;
        outline: none;
        position: relative;
        padding: 0 16px;
        height: 64px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: color 0.2s, background 0.2s;
        .nav-icon {
          margin-right: 6px;
          color: #A1A1AA;
          transition: color 0.2s;
          display: flex;
          align-items: center;
        }
        &:hover, &:focus {
          color: #00BFA6;
          .nav-icon {
            color: #00BFA6;
          }
        }
        &.is-active {
          color: #00BFA6;
          &::after {
            content: '';
            display: block;
            position: absolute;
            left: 16px;
            right: 16px;
            bottom: 10px;
            height: 2px;
            background: #00BFA6;
            border-radius: 2px;
            box-shadow: 0 0 6px 0 #00BFA6;
            transition: all 0.2s;
          }
        }
        &:focus {
          outline: 2px solid #00BFA6;
          outline-offset: 2px;
        }
      }
      .user-dropdown {
        display: flex;
        align-items: center;
        height: 64px;
        gap: 8px;
        .nav-label {
          display: flex;
          align-items: center;
        }
        .logout-btn {
          display: flex;
          align-items: center;
          height: 32px;
          margin-left: 8px;
          padding: 0 10px;
          border-radius: 6px;
          background: none;
          color: var(--color-text-primary);
          font-weight: 600;
          font-size: 15px;
          transition: background 0.2s, color 0.2s, box-shadow 0.2s;
          .nav-icon {
            margin-right: 4px;
          }
          &:hover, &:focus {
            background: rgba(0,191,166,0.08);
            color: #00BFA6;
            box-shadow: 0 0 8px 0 #00BFA6;
          }
        }
      }
      .login-btn {
        border-radius: 6px;
        background: none;
        color: var(--color-text-primary);
        font-weight: 600;
        transition: background 0.2s, color 0.2s, box-shadow 0.2s;
        &:hover, &:focus {
          background: rgba(0,191,166,0.08);
          color: #00BFA6;
          box-shadow: 0 0 8px 0 #00BFA6;
        }
      }
    }
  }
}

// Mobile styles
@media (max-width: 900px) {
  .navbar-dark-glass {
    padding: 0 8px;
    .navbar-brand .navbar-burger {
      display: block;
    }
    .navbar-menu {
      position: absolute;
      top: 64px;
      left: 0;
      width: 100vw;
      background: rgba(24,24,27,0.98);
      box-shadow: 0 8px 24px rgba(0,0,0,0.4);
      border-bottom: 1px solid rgba(255,255,255,0.05);
      display: none;
      flex-direction: column;
      align-items: flex-start;
      padding: 8px 0;
      z-index: 101;
      &.is-active {
        display: flex;
        animation: slideDown 0.2s ease-in;
      }
      .navbar-end {
        flex-direction: column;
        width: 100%;
        .navbar-item {
          width: 100%;
          padding: 12px 16px;
          height: auto;
        }
      }
    }
  }
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-16px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
