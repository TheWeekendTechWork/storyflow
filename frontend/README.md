# StoryFlow Frontend - Complete Documentation

**Status**: Production Ready  
**Version**: 1.2.0  
**Framework**: Vue 3 + Vite + TypeScript

---

## 📋 Table of Contents

1. [Overview](#-overview)
2. [Quick Start](#-quick-start)
3. [Project Structure](#-project-structure)
4. [Components](#-components)
5. [Views](#-views)
6. [State Management](#-state-management)
7. [API Integration](#-api-integration)
8. [Styling & Theming](#-styling--theming)
9. [Build & Deployment](#-build--deployment)
10. [Development Guide](#-development-guide)
11. [Troubleshooting](#-troubleshooting)

---

## 🎯 Overview

StoryFlow Frontend is a modern Vue 3 application built with:

- **Framework**: Vue 3 + Vite + TypeScript
- **Build Tool**: Vite (⚡ Lightning-fast build)
- **State Management**: Pinia (lightweight alternative to Vuex)
- **Routing**: Vue Router
- **HTTP Client**: Fetch API
- **Styling**: Bulma CSS + Custom SCSS
- **Compression**: Pako (gzip)
- **Authentication**: JWT-based with localStorage

### Key Features

- ✨ **Retro typewriter UI** with gradient animations
- 🎨 **Responsive design** for all devices
- 🔐 **Secure JWT authentication**
- 📊 **Real-time dashboard** with KPIs
- ⚡ **Fast builds** with Vite
- 🎯 **Type-safe** with TypeScript

---

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+** and **npm**
- **Backend running** on http://localhost:3000

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Application opens at: http://localhost:5173
```

### Environment Setup

Create `.env.local` in `/frontend`:

```env
VITE_API_URL=http://localhost:3000/api
```

### Verify Setup

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Run type check
npm run type-check
```

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── App.vue                 # Root Vue component
│   ├── main.js                 # Vue app entry point
│   ├── config.ts               # Configuration & constants
│   ├── types.ts                # TypeScript type definitions
│   ├── vite-env.d.ts           # Vite type declarations
│   │
│   ├── components/
│   │   ├── StorySelection.vue  # Story selector component
│   │   └── dashboard/
│   │       ├── Leaderboard.vue # Leaderboard display
│   │       ├── MiniTabs.vue    # Status tabs
│   │       ├── TextRow.vue     # Story row component
│   │       └── TopKPIBar.vue   # KPI metrics bar
│   │
│   ├── views/
│   │   ├── DashboardView.vue   # Main dashboard page
│   │   ├── EditorView.vue      # Story editor page
│   │   ├── LoginView.vue       # Login page
│   │   └── RegisterView.vue    # Registration page
│   │
│   ├── stores/
│   │   └── auth.ts             # Authentication store (Pinia)
│   │
│   ├── router/
│   │   └── index.ts            # Vue Router configuration
│   │
│   ├── api/
│   │   ├── index.ts            # API base configuration
│   │   └── realServer.ts       # API client with auth
│   │
│   └── styles/
│       ├── tokens.scss         # Design tokens & colors
│       └── main.scss           # Global styles
│
├── public/                      # Static assets
├── vite.config.js              # Vite configuration
├── tsconfig.json               # TypeScript configuration
├── tsconfig.node.json          # TypeScript Node config
├── index.html                  # HTML entry point
├── package.json                # Dependencies
└── README.md                   # This file
```

---

## 🧩 Components

### StorySelection.vue

Displays available stories and allows selection.

**Props**: None  
**Emits**: `story-selected`

**Usage**:

```vue
<StorySelection @story-selected="handleSelection" />
```

### Dashboard Components

#### TopKPIBar.vue

Displays key performance indicators.

**Data**:

- **Top Progress**: Leading contributor's percentage
- **Total Words**: Aggregate word count
- **% Goal Achieved**: Project progress
- **Active Texts**: Active stories count

**Props**: None  
**Features**: Real-time updates, responsive grid

#### Leaderboard.vue

Shows contributor rankings with sorting.

**Features**:

- Sort by words or percentage
- Color-coded status badges (🟢🔵🟡🔴)
- Medal badges (🥇🥈🥉) for top 3
- Click for detailed stats

**Props**:

```typescript
{
  limit?: number;          // Default: 50
  sortBy?: 'words' | 'percentage';  // Default: 'words'
}
```

#### MiniTabs.vue

Displays stories by status.

**Tabs**:

- **In Progress**: Currently being written
- **Completed**: Finished stories
- **Defunct**: Abandoned stories

**Features**:

- Badge showing story count per tab
- Expandable story rows
- Progress bars
- Contributor avatars

#### TextRow.vue

Individual story row component.

**Props**:

```typescript
{
  story: {
    id: number;
    title: string;
    wordCount: number;
    contributors: Contributor[];
    status: 'in_progress' | 'completed' | 'defunct';
  }
}
```

**Events**: `click`, `expand`

---

## 📄 Views

### LoginView.vue

Handles user login.

**Features**:

- Username/email input
- Password input
- Error messages
- Remember me option
- Register link

**Flow**:

1. User enters credentials
2. Submits form
3. Backend validates
4. Token stored in localStorage
5. Redirect to dashboard

### RegisterView.vue

Handles user registration.

**Fields**:

- Username (3-30 chars, alphanumeric + underscore/dash)
- Display Name (full name)
- Email (valid email)
- Password (minimum 6 chars)
- Confirm Password

**Validation**:

- Username uniqueness (checked on server)
- Email format
- Password match
- Password strength

### EditorView.vue

Main story editor interface.

**Features**:

- Auto-expanding textarea
- Real-time word count
- 1000-5000 word validation
- Auto-save drafts
- Compression preview
- Back to dashboard button

**Layout**:

```
┌─────────────────────────────────────┐
│ Header: Title Input                 │
├─────────────────────────────────────┤
│ Main Textarea Area                  │
│ (Auto-expanding as user types)      │
├─────────────────────────────────────┤
│ Footer:                             │
│ Word Count | Validation Status      │
│ Save Draft | Submit Story           │
└─────────────────────────────────────┘
```

### DashboardView.vue

Main dashboard with all analytics.

**Components**:

- TopKPIBar (metrics)
- Leaderboard (rankings)
- MiniTabs (stories)
- Filters (date range, status)

**Features**:

- Real-time updates
- Responsive layout
- Mock data for development
- Filter and search

---

## 🏪 State Management (Pinia)

### Auth Store

Located in `src/stores/auth.ts`

**State**:

```typescript
{
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  error: string | null;
  loading: boolean;
}
```

**Actions**:

#### login(username, password)

```typescript
const authStore = useAuthStore();
await authStore.login("john_doe", "password123");
```

#### register(userData)

```typescript
await authStore.register({
  username: "new_user",
  email: "user@example.com",
  password: "password123",
  displayName: "New User",
});
```

#### logout()

```typescript
authStore.logout();
// Clears token and user data
```

#### checkAuth()

```typescript
// Called on app load to check for existing token
await authStore.checkAuth();
```

**Getters**:

```typescript
authStore.isAuthenticated; // Boolean
authStore.user; // User object or null
authStore.token; // JWT token or null
authStore.displayName; // User's display name
```

**Usage in Components**:

```vue
<script setup lang="ts">
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();

if (authStore.isAuthenticated) {
  console.log("Welcome", authStore.user?.display_name);
}
</script>
```

---

## 🌐 API Integration

### Base Configuration

File: `src/api/index.ts`

```typescript
export const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";
```

### Authenticated Requests

File: `src/api/realServer.ts`

The `authFetch` function automatically:

- Injects JWT token in Authorization header
- Handles token refresh
- Manages error responses

**Usage**:

```typescript
import { authFetch } from "@/api/realServer";

// GET request
const response = await authFetch(`${API_BASE}/stories`);

// POST request
const response = await authFetch(`${API_BASE}/submit-story`, {
  method: "POST",
  body: JSON.stringify({ title: "My Story", content: "..." }),
});

// With token refresh handling
try {
  const data = await authFetch(url);
} catch (error) {
  // Handle 401 (token expired) automatically
}
```

### API Endpoints

**Authentication**:

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

**Stories**:

- `GET /api/stories` - List stories
- `POST /api/submit-story` - Submit story
- `GET /api/story/:flowId` - Get story details
- `POST /api/stories/:flowId/draft` - Save draft
- `POST /api/stories/:flowId/publish` - Publish story

**Dashboard**:

- `GET /api/dashboard/summary` - Dashboard metrics
- `GET /api/contributors/stats` - Leaderboard data
- `GET /api/texts` - Stories with contributors

---

## 🎨 Styling & Theming

### Global Styles

File: `src/styles/main.scss`

Includes:

- CSS resets
- Typography
- Colors and gradients
- Responsive breakpoints

### Design Tokens

File: `src/styles/tokens.scss`

Contains:

- Color variables (primary, secondary, accent)
- Typography scales
- Spacing scale
- Shadow definitions
- Animation timing

**Usage**:

```scss
.container {
  color: $primary-color;
  font-size: $font-size-large;
  margin: $spacing-md;
  box-shadow: $shadow-lg;
}
```

### Bulma Integration

Bulma CSS framework provides:

- Responsive grid system
- Component styles
- Utility classes
- Responsive helpers

**Usage**:

```vue
<div class="container">
  <div class="columns">
    <div class="column is-half">...</div>
    <div class="column is-half">...</div>
  </div>
</div>
```

### Customization

Edit variables in `tokens.scss`:

```scss
// Colors
$primary-color: #00d1b2;
$secondary-color: #209cee;
$accent-color: #ff6358;

// Typography
$font-family: "Press Start 2P", cursive;
$font-size-base: 14px;

// Spacing
$spacing-xs: 0.25rem;
$spacing-sm: 0.5rem;
$spacing-md: 1rem;
$spacing-lg: 2rem;
```

---

## 🏗️ Build & Deployment

### Development Build

```bash
# Start dev server with hot reload
npm run dev

# Server runs on http://localhost:5173
# Hot module replacement (HMR) enabled
```

### Production Build

```bash
# Build for production
npm run build

# Output: dist/ directory
# Optimized, minified, and tree-shaken code
```

### Preview Production Build

```bash
# Build and preview locally
npm run preview

# Helps verify production build before deployment
```

### Type Checking

```bash
# Check TypeScript types
npm run type-check

# Or run with watch mode
npm run type-check --watch
```

### Deployment Steps

1. **Build**

   ```bash
   npm run build
   ```

2. **Deploy dist/ folder**

   - For Render: Built automatically, served from backend
   - For Vercel: Connect GitHub, auto-deploys
   - For Netlify: Upload dist/ or connect GitHub

3. **Update API URL**
   - Development: `http://localhost:3000/api`
   - Production: `https://your-api.onrender.com/api`

### Environment Variables

Create `.env.production`:

```env
VITE_API_URL=https://your-api.onrender.com/api
```

---

## 🚀 Development Guide

### Adding a New Component

1. **Create component file**

   ```bash
   touch src/components/MyComponent.vue
   ```

2. **Add component code**

   ```vue
   <template>
     <div class="my-component">
       <h1>{{ title }}</h1>
     </div>
   </template>

   <script setup lang="ts">
   defineProps<{
     title: string;
   }>();
   </script>

   <style scoped>
   .my-component {
     /* styles */
   }
   </style>
   ```

3. **Import in parent**

   ```vue
   <script setup>
   import MyComponent from "@/components/MyComponent.vue";
   </script>

   <template>
     <MyComponent title="Hello" />
   </template>
   ```

### Adding a New View

1. **Create view file**

   ```bash
   touch src/views/MyView.vue
   ```

2. **Add to router**

   ```typescript
   // src/router/index.ts
   {
     path: '/my-page',
     component: () => import('@/views/MyView.vue'),
     meta: { requiresAuth: true }  // if protected
   }
   ```

3. **Navigate to view**
   ```typescript
   import { useRouter } from "vue-router";
   const router = useRouter();
   router.push("/my-page");
   ```

### Using the Auth Store

```vue
<script setup lang="ts">
import { useAuthStore } from "@/stores/auth";
import { computed } from "vue";

const authStore = useAuthStore();
const isLoggedIn = computed(() => authStore.isAuthenticated);
const userName = computed(() => authStore.user?.display_name);

const handleLogout = () => {
  authStore.logout();
};
</script>

<template>
  <div v-if="isLoggedIn">
    <p>Welcome, {{ userName }}!</p>
    <button @click="handleLogout">Logout</button>
  </div>
</template>
```

### Making API Calls

```vue
<script setup lang="ts">
import { authFetch } from "@/api/realServer";
import { API_BASE } from "@/api";
import { ref } from "vue";

const stories = ref([]);
const loading = ref(false);
const error = ref<string | null>(null);

const fetchStories = async () => {
  loading.value = true;
  error.value = null;

  try {
    const response = await authFetch(`${API_BASE}/stories`);
    if (!response.ok) throw new Error("Failed to fetch");
    stories.value = await response.json();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unknown error";
  } finally {
    loading.value = false;
  }
};

onMounted(fetchStories);
</script>

<template>
  <div>
    <div v-if="loading">Loading...</div>
    <div v-if="error" class="error">{{ error }}</div>
    <div v-for="story in stories" :key="story.id">
      {{ story.title }}
    </div>
  </div>
</template>
```

---

## 🐛 Troubleshooting

### Frontend Won't Start

**Error**: "ENOENT: no such file or directory"

```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install
npm run dev
```

### Vite Port Already in Use

**Error**: "Port 5173 is already in use"

```bash
# Use different port
npm run dev -- --port 5174

# Or kill process on port
lsof -i :5173 | grep node | awk '{print $2}' | xargs kill
```

### API Connection Issues

**Error**: "Failed to fetch" or "CORS error"

1. Check backend is running: `curl http://localhost:3000/api/health`
2. Verify `.env.local` has correct `VITE_API_URL`
3. Check browser console for specific CORS error
4. Verify backend CORS configuration

### TypeScript Errors

**Error**: "Type definitions not found"

```bash
# Regenerate type definitions
npm run type-check
npm install --save-dev @types/node
```

### Build Fails

**Error**: "Build failed"

```bash
# Check for TypeScript errors
npm run type-check

# Clear cache and rebuild
rm -rf dist node_modules/.vite
npm run build
```

### Token Not Persisting

**Issue**: User logged out after page refresh

1. Check browser localStorage in DevTools
2. Verify token is being saved: `localStorage.getItem('authToken')`
3. Check `auth.ts` store for persistence logic
4. Check token expiry in backend

### Styling Not Applied

**Issue**: Custom styles not showing

```bash
# Check import order in main.js
import '@/styles/main.scss'  // Must import before Bulma

# Clear browser cache
# Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

### Component Not Rendering

**Issue**: Component shows blank or error

1. Check component path in import
2. Verify component name in template
3. Check props/data types match
4. Open browser DevTools → Console for errors

---

## 📚 Additional Resources

- **Vue 3 Docs**: https://vuejs.org/
- **Vite Docs**: https://vitejs.dev/
- **Pinia Docs**: https://pinia.vuejs.org/
- **TypeScript Docs**: https://www.typescriptlang.org/
- **Bulma Docs**: https://bulma.io/

---

## 📄 License

MIT License - See root `LICENSE` file for details

---

<div align="center">

**Built for collaborative storytelling with Vue.js ❤️**

[← Back to Main README](../README.md)

</div>
