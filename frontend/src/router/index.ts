import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import DashboardView from "@/views/DashboardView.vue";
import EditorView from "@/views/EditorView.vue";
import LoginView from "@/views/LoginView.vue";
import RegisterView from "@/views/RegisterView.vue";
import BranchVisualizationView from "@/views/BranchVisualizationView.vue";
import ReaderView from "@/views/ReaderView.vue";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: "/dashboard",
  },
  {
    path: "/dashboard",
    name: "Dashboard",
    component: DashboardView,
    meta: {
      title: "Dashboard - StoryFlow",
    },
  },
  {
    path: "/editor",
    name: "Editor",
    component: EditorView,
    meta: {
      title: "Write Story - StoryFlow",
      requiresAuth: true,
    },
  },
  {
    path: "/reader",
    name: "Reader",
    component: ReaderView,
    meta: {
      title: "Read Stories - StoryFlow",
    },
  },
  {
    path: "/branches",
    name: "BranchVisualization",
    component: BranchVisualizationView,
    meta: {
      title: "Story Branches - StoryFlow",
    },
  },
  {
    path: "/login",
    name: "Login",
    component: LoginView,
    meta: {
      title: "Login - StoryFlow",
      guest: true,
    },
  },
  {
    path: "/register",
    name: "Register",
    component: RegisterView,
    meta: {
      title: "Register - StoryFlow",
      guest: true,
    },
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/dashboard",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  },
});

// Update document title based on route meta
router.beforeEach(async (to, _from, next) => {
  const title = to.meta.title as string;
  if (title) {
    document.title = title;
  }

  const authStore = useAuthStore();

  // Try to fetch user if token exists but user is not loaded
  if (authStore.token && !authStore.user) {
    try {
      await authStore.fetchUser();
    } catch (error) {
      // Token is invalid, will be cleared by fetchUser
    }
  }

  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({
      name: "Login",
      query: { redirect: to.fullPath },
    });
    return;
  }

  // Redirect authenticated users away from guest pages
  if (to.meta.guest && authStore.isAuthenticated) {
    next({ name: "Dashboard" });
    return;
  }

  next();
});

export default router;
