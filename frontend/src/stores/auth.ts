/**
 * Authentication Store
 * Manages user authentication state and provides auth-related actions
 */

import { defineStore } from "pinia";
import { ref, computed } from "vue";

const API_BASE = "http://localhost:3000/api";

interface User {
  id: number;
  username: string;
  email: string;
  display_name: string;
  avatar_url: string;
  created_at?: string;
  last_login?: string;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
  displayName: string;
}

interface LoginData {
  username: string;
  password: string;
}

export const useAuthStore = defineStore("auth", () => {
  // State
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem("auth_token"));
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Computed
  const isAuthenticated = computed(() => !!token.value && !!user.value);

  // Actions
  async function register(data: RegisterData) {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Registration failed");
      }

      const result = await response.json();

      // Set token and user
      token.value = result.token;
      user.value = result.user;

      // Store token in localStorage
      localStorage.setItem("auth_token", result.token);

      return result.user;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function login(data: LoginData) {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Login failed");
      }

      const result = await response.json();

      // Set token and user
      token.value = result.token;
      user.value = result.user;

      // Store token in localStorage
      localStorage.setItem("auth_token", result.token);

      return result.user;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchUser() {
    if (!token.value) {
      return null;
    }

    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_BASE}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      });

      if (!response.ok) {
        // Token is invalid, clear auth
        logout();
        throw new Error("Session expired");
      }

      const result = await response.json();
      user.value = result.user;

      return result.user;
    } catch (err: any) {
      error.value = err.message;
      logout();
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updateProfile(updates: {
    displayName?: string;
    avatarUrl?: string;
  }) {
    if (!token.value) {
      throw new Error("Not authenticated");
    }

    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_BASE}/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token.value}`,
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Profile update failed");
      }

      const result = await response.json();
      user.value = result.user;

      return result.user;
    } catch (err: any) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    error.value = null;
    localStorage.removeItem("auth_token");
  }

  function clearError() {
    error.value = null;
  }

  return {
    // State
    user,
    token,
    loading,
    error,

    // Computed
    isAuthenticated,

    // Actions
    register,
    login,
    fetchUser,
    updateProfile,
    logout,
    clearError,
  };
});
