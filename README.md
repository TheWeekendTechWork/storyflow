# 🎭 StoryFlow - Collaborative Story Writing Platform

<div align="center">

**Building the world's biggest story, handcrafted by millions of minds and thoughts.**

_Because great stories are written together!_ ✨

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Vue.js](https://img.shields.io/badge/Vue.js-3+-4FC08D.svg)](https://vuejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4+-000000.svg)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3+-003B57.svg)](https://sqlite.org/)
[![Supabase](https://img.shields.io/badge/Supabase-2+-3ECF8E.svg)](https://supabase.com/)
[![Cloudflare R2](https://img.shields.io/badge/Cloudflare_R2-10GB_free-F38020.svg)](https://www.cloudflare.com/products/r2/)
[![Render](https://img.shields.io/badge/Render-Free-46E3B7.svg)](https://render.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**✨ $0/month hosting • 1M+ stories • 47% compression • Production-ready ✨**

[🚀 Quick Start](#-quick-start) • [📚 Documentation](#-documentation) • [� UI Guidelines](#-ui-design-guidelines) • [🌐 Production](#-production-deployment) • [🛠️ API](#-api-endpoints)

</div>

---

## 📋 Table of Contents

1. [What is StoryFlow?](#-what-is-storyflow)
2. [Quick Start](#-quick-start)
3. [Tech Stack](#-tech-stack)
4. [UI Design Guidelines](#-ui-design-guidelines)
5. [Architecture](#-architecture)
6. [Features](#-features)
7. [Production Deployment](#-production-deployment)
8. [Configuration](#-configuration)
9. [API Endpoints](#-api-endpoints)

---

## 🎨 UI Design Guidelines

StoryFlow uses a **unified design system** combining the **Solarized color palette** with **Bulma CSS framework** for consistent, accessible, and aesthetically pleasing interfaces across all pages.

### Design Philosophy

- **Perceptual Uniformity**: Solarized colors are scientifically designed for equal lightness and harmonious hue relationships
- **Component Structure**: Bulma provides robust, responsive components
- **Semantic Colors**: Consistent color meanings across the entire application
- **Accessibility First**: High contrast ratios for all text and interactive elements

### Solarized Color Palette

#### Base Colors

**Light Mode (Default)**

```scss
--solarized-base3: #fdf6e3; // Primary background
--solarized-base2: #eee8d5; // Secondary background/highlights
--solarized-base00: #657b83; // Body text
--solarized-base01: #586e75; // Secondary text/comments
```

**Dark Mode (Editor/Dashboard)**

```scss
--solarized-base03: #002b36; // Primary background
--solarized-base02: #073642; // Secondary background/highlights
--solarized-base0: #839496; // Body text
--solarized-base1: #93a1a1; // Secondary text/comments
```

#### Accent Colors

All accent colors work beautifully in both light and dark modes:

```scss
--solarized-yellow: #b58900; // Warnings, highlights
--solarized-orange: #cb4b16; // Special attention
--solarized-red: #dc322f; // Errors, danger
--solarized-magenta: #d33682; // Accents, special elements
--solarized-violet: #6c71c4; // Links (hover state)
--solarized-blue: #268bd2; // Primary actions, links
--solarized-cyan: #2aa198; // Info, secondary actions
--solarized-green: #859900; // Success, positive feedback
```

### Semantic Color Mappings

#### Primary Actions & Branding

```scss
--color-primary: var(--solarized-blue); // Primary buttons, links
--color-link: var(--solarized-blue); // Text links
--color-link-hover: var(--solarized-violet); // Link hover state
```

#### Status Colors

```scss
--color-success: var(--solarized-green); // Success messages, confirmations
--color-warning: var(--solarized-yellow); // Warnings, cautions
--color-danger: var(--solarized-red); // Errors, destructive actions
--color-info: var(--solarized-cyan); // Informational messages
```

#### UI Elements

```scss
--color-background: var(--solarized-base3); // Page background (light mode)
--color-background-secondary: var(--solarized-base2); // Secondary surfaces
--color-text: var(--solarized-base00); // Primary text
--color-text-secondary: var(--solarized-base01); // Secondary text, captions
--color-border: #d3cbb8; // Borders, dividers
--color-shadow: rgba(101, 123, 131, 0.1); // Shadows
```

### Bulma Integration

#### Component Styling

All Bulma components automatically inherit the Solarized color scheme:

```html
<!-- Primary button (Solarized blue) -->
<button class="button is-primary">Save Story</button>

<!-- Success button (Solarized green) -->
<button class="button is-success">Publish</button>

<!-- Warning notification (Solarized yellow) -->
<div class="notification is-warning">Check word count</div>

<!-- Info message (Solarized cyan) -->
<article class="message is-info">
  <div class="message-body">Tip: Use keyboard shortcuts</div>
</article>
```

#### Cards & Surfaces

```html
<div class="card">
  <div class="card-content">
    <!-- Automatically styled with Solarized background and text colors -->
  </div>
</div>

<div class="box">
  <!-- Box component with Solarized surface colors and shadows -->
</div>
```

### Page-Specific Themes

#### Reader View (Light Mode)

- Background: `--solarized-base3` (#fdf6e3)
- Text: `--solarized-base00` (#657b83)
- Surfaces: `--solarized-base2` (#eee8d5)
- Best for: Long-form reading, reduced eye strain

#### Editor & Dashboard (Dark Mode)

- Background: `--solarized-base03` (#002b36)
- Text: `--solarized-base0` (#839496)
- Surfaces: `--solarized-base02` (#073642)
- Best for: Extended writing sessions, nighttime use

#### Auth Pages (Light Mode)

- Background: `--solarized-base3` (#fdf6e3)
- Forms: `--solarized-base2` surfaces with Bulma form controls
- Accent: Solarized blue for primary actions

### Usage Guidelines

#### 1. Always Use CSS Variables

```scss
// ✅ CORRECT - Uses semantic variables
.my-component {
  background-color: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

// ❌ WRONG - Hardcoded hex values
.my-component {
  background-color: #fdf6e3;
  color: #657b83;
  border: 1px solid #d3cbb8;
}
```

#### 2. Semantic Color Selection

```scss
// ✅ CORRECT - Semantic meaning
.success-message {
  background-color: var(--color-success); // Green for success
}

.error-message {
  background-color: var(--color-danger); // Red for errors
}

// ❌ WRONG - Direct color references
.success-message {
  background-color: var(--solarized-green);
}
```

#### 3. Bulma Component Classes

```html
<!-- ✅ CORRECT - Use Bulma classes with semantic meanings -->
<button class="button is-primary">Primary Action</button>
<button class="button is-success">Confirm</button>
<button class="button is-danger">Delete</button>

<!-- ❌ WRONG - Custom classes duplicating Bulma -->
<button class="custom-blue-button">Primary Action</button>
```

#### 4. Highlight Colors (Special Case)

For text highlighting features, use Solarized accent colors directly for visual distinction:

```typescript
const highlightColors = [
  { label: "Yellow", value: "yellow", color: "#b58900" }, // Solarized yellow
  { label: "Green", value: "green", color: "#859900" }, // Solarized green
  { label: "Blue", value: "blue", color: "#268bd2" }, // Solarized blue
  { label: "Cyan", value: "cyan", color: "#2aa198" }, // Solarized cyan
  { label: "Magenta", value: "magenta", color: "#d33682" }, // Solarized magenta
];
```

### Accessibility Checklist

- ✅ All text meets WCAG AA contrast ratios (4.5:1 for normal text, 3:1 for large text)
- ✅ Interactive elements have clear focus states using `--color-primary`
- ✅ Error states use `--color-danger` with sufficient contrast
- ✅ Success states use `--color-success` with clear visual feedback
- ✅ Color is never the only indicator of state (use icons, text, or patterns)

### Theme Customization

To add a new theme mode (e.g., "Auto" that follows system preferences):

1. **Update tokens.scss**:

```scss
body.theme-auto {
  @media (prefers-color-scheme: dark) {
    @extend body.theme-dark;
  }
}
```

2. **Add theme toggle** in your component:

```typescript
const currentTheme = ref<"light" | "dark" | "auto">("light");

function applyTheme(theme: string) {
  document.body.className = theme === "light" ? "" : `theme-${theme}`;
}
```

### File Locations

- **Color Definitions**: `frontend/src/styles/tokens.scss`
- **Global Overrides**: `frontend/src/App.vue`
- **Bulma Import**: `frontend/src/main.js`
- **Component Styles**: Each `.vue` file imports tokens: `@import '@/styles/tokens.scss';`

### Resources

- [Solarized Official Site](https://ethanschoonover.com/solarized/)
- [Bulma Documentation](https://bulma.io/documentation/)
- [WCAG Contrast Checker](https://webaim.org/resources/contrastchecker/)

---

9. [API Endpoints](#-api-endpoints)9. [Database Schema](#-database-schema)

10. [Database Schema](#-database-schema)10. [Development Guide](#-development-guide)

11. [Development Guide](#-development-guide)11. [Troubleshooting](#-troubleshooting)

12. [Troubleshooting](#-troubleshooting)12. [Documentation](#-documentation)

13. [Documentation](#-documentation)

---

---

## 📋 Table of Contents## 🌟 What is StoryFlow?

## 🌟 What is StoryFlow?

1. [What is StoryFlow?](#-what-is-storyflow)StoryFlow is a **full-stack story-writing web application** featuring:

StoryFlow is a **full-stack collaborative story-writing web application** that enables users to create, edit, and manage stories with:

2. [Quick Start](#-quick-start)

- ✍️ **Immersive typewriter-style text editor** with retro aesthetics

- 🎨 **Animated gradient UI** with Press Start 2P font3. [Complete Guide](#complete-guide)- ✍️ **Immersive typewriter-style text editor** with retro aesthetics

- 📊 **Real-time word counting** (1000-5000 words validation)

- 💾 **Lossless gzip compression** (47% average compression ratio)4. [Architecture](#-architecture)- 🎨 **Animated gradient UI** with Press Start 2P font

- 🚀 **Production-ready** with zero-cost hosting

- 📈 **Scalable to millions** of stories5. [Features](#-features)- 📊 **Real-time word counting** (1000-5000 words validation)

- 🔐 **JWT Authentication** with secure password hashing

- 👥 **Collaborative features** with contributor tracking6. [Dashboard](#-dashboard)- 💾 **Lossless gzip compression** (47% average compression ratio)

- 📊 **Advanced Dashboard** with analytics and leaderboards

7. [Authentication](#-authentication)- 🚀 **Production-ready** with zero-cost hosting

### 🎯 Key Features

8. [API Endpoints](#-api-endpoints)- 📈 **Scalable to millions** of stories

| Feature | Description |

|---------|-------------|9. [Database Schema](#-database-schema)

| **✨ Retro UI** | Typewriter aesthetic with gradient animations |

| **📝 Smart Editor** | Auto-expanding textarea with formatting toolbar |10. [Deployment](#-deployment)### 🎯 Key Features

| **🔢 Word Validation** | 1000-5000 word range with real-time counting |

| **💾 Compression** | Gzip compression saves ~53% storage space |11. [Development Guide](#-development-guide)

| **🏗️ Hybrid Storage** | SQLite + Filesystem (dev) → Supabase + R2 (prod) |

| **🚀 Zero Cost** | Free hosting for up to 2M stories |12. [Troubleshooting](#-troubleshooting)| Feature | Description |

| **🔐 Authentication** | JWT tokens with bcrypt password hashing (10 rounds) |

| **👥 Contributors** | Track contributor stats with word counts || ---------------------------- | ------------------------------------------------ |

| **📊 Dashboard** | KPIs, leaderboards, and analytics |

| **🌐 Production-Ready** | Deploy to Render + Supabase + R2 for $0/month |---| **✨ Retro UI** | Typewriter aesthetic with gradient animations |

---| **📝 Smart Editor** | Auto-expanding textarea with formatting toolbar |

## 🚀 Quick Start## 🌟 What is StoryFlow?| **🔢 Word Validation** | 1000-5000 word range with real-time counting |

### Prerequisites| **💾 Compression** | Gzip compression saves ~53% storage space |

- **Node.js 18+** and **npm**StoryFlow is a **full-stack collaborative story-writing web application** that enables users to create, edit, and manage stories with:| **🏗️ Hybrid Storage** | SQLite + Filesystem (dev) → Supabase + R2 (prod) |

- **Git** for version control

| **🚀 Zero Cost** | Free hosting for up to 2M stories |

### 1. Clone & Install

- ✍️ **Immersive typewriter-style text editor** with retro aesthetics| **📊 Monitoring** | Health checks and performance metrics |

`````bash

# Clone the repository- 🎨 **Animated gradient UI** with Press Start 2P font| **🔧 Environment Switching** | No code changes between dev/prod |

git clone https://github.com/yourusername/storyflow.git

cd storyflow- 📊 **Real-time word counting** (1000-5000 words validation)



# Install all dependencies- 💾 **Lossless gzip compression** (47% average compression ratio)---

npm install

npm install --prefix frontend- 🚀 **Production-ready** with zero-cost hosting

npm install --prefix backend

```- 📈 **Scalable to millions** of stories## 🏗️ Architecture



### 2. Start Development Server- 🔐 **JWT Authentication** with secure password hashing



```bash- 👥 **Collaborative features** with contributor tracking### Local Development

# From the root directory, run both servers

npm run dev- 📊 **Advanced Dashboard** with analytics and leaderboards



# This starts:````

# - Frontend: http://localhost:5173

# - Backend: http://localhost:3000### 🎯 Key Features┌─────────────────────────────────────────────────────────────┐

`````

│ Frontend (Vue 3 + Vite) → Backend (Express) → SQLite │

### 3. Verify Setup

| Feature | Description |│ localhost:5173 localhost:3000 + Files │

````bash

# Test the setup|---------|-------------|└─────────────────────────────────────────────────────────────┘

cd backend && node test-setup.js

```| **✨ Retro UI** | Typewriter aesthetic with gradient animations |```



Expected output:| **📝 Smart Editor** | Auto-expanding textarea with formatting toolbar |

````

✅ All services initialized successfully!| **🔢 Word Validation** | 1000-5000 word range with real-time counting |### Production

Configuration:

Environment: development| **💾 Compression** | Gzip compression saves ~53% storage space |

Database: sqlite

Storage: filesystem| **🏗️ Hybrid Storage** | SQLite + Filesystem (dev) → Supabase + R2 (prod) |```

````

| **🚀 Zero Cost** | Free hosting for up to 2M stories |┌─────────────────────────────────────────────────────────────┐

### 4. Explore the Application

| **📊 Monitoring** | Health checks and performance metrics |│  Frontend (Vue 3)  →  Backend (Express)  →  Supabase + R2  │

- **Dashboard:** http://localhost:5173/dashboard

- **Editor:** http://localhost:5173/editor (requires login)| **🔧 Environment Switching** | No code changes between dev/prod |│  Render CDN            Render Server         Cloud Storage │

- **Register:** http://localhost:5173/register

- **Login:** http://localhost:5173/login| **🔐 Authentication** | JWT tokens with bcrypt password hashing |└─────────────────────────────────────────────────────────────┘

- **Health Check:** http://localhost:3000/api/health

| **👥 Contributors** | Track contributor stats with word counts |```

---

| **📊 Dashboard** | KPIs, leaderboards, and analytics |

## 🛠️ Tech Stack

| **🎨 Theme System** | Automatic design token generation |### Tech Stack

| Layer | Technology | Purpose |

|-------|-----------|---------|

| **Frontend** | Vue 3 + Vite + TypeScript | Reactive UI & fast builds |

| **Backend** | Express.js | REST API server |---| Layer           | Technology      | Purpose                   |

| **Database** | SQLite/Supabase | Metadata storage |

| **Storage** | Filesystem/R2 | Compressed story content || --------------- | --------------- | ------------------------- |

| **Compression** | Pako (gzip) | Lossless compression |

| **Auth** | JWT + bcrypt | Secure authentication |## 🚀 Quick Start| **Frontend**    | Vue 3 + Vite    | Reactive UI & fast builds |

| **State** | Pinia | Frontend state management |

| **Styling** | Bulma + Custom SCSS | Responsive design || **Backend**     | Express.js      | REST API server           |

| **Hosting** | Render | Free web service |

### Prerequisites| **Database**    | SQLite/Supabase | Metadata storage          |

---

| **Storage**     | Filesystem/R2   | Compressed content        |

## 🏗️ Architecture

- **Node.js 18+** and **npm**| **Compression** | Pako (gzip)     | Lossless compression      |

### Local Development

- **Git** for version control| **Hosting**     | Render          | Free web service          |

````

┌─────────────────────────────────────────────────────────────┐| **Styling** | Bulma + Custom | Responsive design |

│ Frontend (Vue 3 + Vite) → Backend (Express) → SQLite │

│ localhost:5173 localhost:3000 + Files │### 1. Clone & Install

└─────────────────────────────────────────────────────────────┘

````---



### Production```bash



```# Clone the repository## 🚀 Quick Start

┌─────────────────────────────────────────────────────────────┐

│ Frontend (Vue 3) → Backend (Express) → Supabase + R2 │git clone https://github.com/yourusername/storyflow.git

│ Render CDN Render Server Cloud Storage │

└─────────────────────────────────────────────────────────────┘cd storyflow### Prerequisites

````

### Project Structure

# Install all dependencies- **Node.js 18+** and **npm**

`````

storyflow/npm install- **Git** for version control

├── backend/

│   ├── server.js               # Express server entry pointnpm install --prefix frontend

│   ├── database.js             # Database abstraction layer

│   ├── storage.js              # Storage abstraction layernpm install --prefix backend

│   ├── auth-service.js         # Authentication logic

│   ├── auth-middleware.js      # Auth middleware````

│   ├── schema.sql              # SQLite schema

│   ├── supabase-schema.sql     # Supabase schema````bash

│   ├── stories/                # Compressed stories (local storage)

│   ├── test-setup.js           # Setup verification### 2. Run Local Development# Clone the repository

│   ├── test-advanced.sh        # Test suite

│   ├── package.json            # Backend dependenciesgit clone https://github.com/yourusername/storyflow.git

│   └── .env.example            # Environment template

├── frontend/```bashcd storyflow

│   ├── src/

│   │   ├── App.vue             # Root Vue component# From the root directory, run both servers

│   │   ├── main.js             # Vue entry point

│   │   ├── config.ts           # Configurationnpm run dev# Install all dependencies

│   │   ├── components/         # Vue components

│   │   ├── views/              # Page viewsnpm install

│   │   ├── stores/             # Pinia stores (auth)

│   │   ├── api/                # API clients# This starts:cd backend && npm install

│   │   ├── router/             # Vue Router

│   │   └── styles/             # SCSS styles# - Frontend: http://localhost:5173cd ../frontend && npm install

│   ├── vite.config.js          # Vite configuration

│   ├── package.json            # Frontend dependencies# - Backend: http://localhost:3000cd ..

│   └── tsconfig.json           # TypeScript config

├── scripts/````

│   └── adapt-theme-bulma.js   # Theme generation

├── render.yaml                 # Render deployment config### 3. Access the Application### 2. Start Development Server

├── package.json                # Root package.json

└── README.md                   # This file- **Dashboard:** http://localhost:5173```bash

`````

- **Write Story:** http://localhost:5173/editor (requires login)# Start both frontend and backend

---

- **Login:** http://localhost:5173/loginnpm run dev

## 📊 Features

- **Register:** http://localhost:5173/register```

### Editor Features

### 4. Quick Test**🎉 Your app is now running:**

- **Typewriter Mode**: Immersive writing experience with retro styling

- **Auto-Expanding Textarea**: Grows as you type````bash- **Frontend**: http://localhost:5173

- **Real-time Word Count**: Instant feedback on word count

- **Validation**: 1000-5000 word range enforcement# Register a new user via API- **Backend**: http://localhost:3000

- **Auto-Save**: Drafts saved automatically

- **Compression**: Content compressed with gzip before storagecurl -X POST http://localhost:3000/api/auth/register \- **Health Check**: http://localhost:3000/api/health

### Dashboard Features -H "Content-Type: application/json" \

- **KPI Cards**: Top progress, total words, % goal achieved, active texts -d '{### 3. Verify Setup

- **Leaderboard**: Sortable contributor rankings with medal badges (🥇🥈🥉)

- **Status Tracking**: In Progress, Completed, Defunct story categories "username": "testuser",

- **Analytics**: Real-time statistics and trends

- **Responsive Design**: Mobile-friendly on all devices "email": "test@example.com",```bash

- **Mock Data**: 50+ contributors, 48+ stories for development

  "password": "password123",# Test the setup

### Authentication Features

    "displayName": "Test User"cd backend && node test-setup.js

- **Registration**: Create accounts with email validation

- **Login**: Secure JWT-based authentication }'```

- **Profile**: User profiles with avatars

- **Logout**: Clean session termination

- **Protected Routes**: Secure access to features

- **Auto-Redirect**: Smart redirects after login# Then login at http://localhost:5173Expected output:

- **Token Persistence**: Sessions survive page refresh

````````

### Collaboration Features

```

- **Contributor Tracking**: Track who contributed what

- **Word Counts**: Accurate contributor word counts per story---✅ All services initialized successfully!

- **Status Updates**: Real-time status changes

- **Story Branching**: Continue stories from other usersConfiguration:

- **Publishing**: Transition stories through statuses

## Complete Guide  Environment: development

---

  Database: sqlite

## 📊 Dashboard

### Project Structure  Storage: filesystem

### Overview

```

The StoryFlow dashboard provides comprehensive analytics and tracking for your collaborative story-writing project.

```

### Components

storyflow/### 4. Explore the Dashboard! 📊

#### 1. **Top KPI Bar**

├── frontend/                    # Vue 3 frontend

- **Top Progress**: Leading contributor's percentage towards 50k target

- **Total Words**: Aggregate word count across all contributors│   ├── src/**Dashboard:** http://localhost:5173/dashboard

- **% Goal Achieved**: Overall project progress

- **Active Texts**: Number of stories currently in progress│   │   ├── components/         # Vue components**Editor:** http://localhost:5173/editor



#### 2. **Leaderboard**│   │   ├── views/              # Page views



- Ranked list of contributors by total word count│   │   ├── stores/             # Pinia storesThe dashboard includes:

- Sortable by words or percentage

- Color-coded status badges:│   │   ├── api/                # API clients

  - 🟢 **Ahead** (≥100%): ≥ 50,000 words

  - 🔵 **On Track** (60-99%): 30,000-49,999 words│   │   ├── router/             # Vue Router- **4 KPI Cards**: Top Progress, Total Words, Goal Achievement, Active Texts

  - 🟡 **At Risk** (30-59%): 15,000-29,999 words

  - 🔴 **Behind** (<30%): < 15,000 words│   │   ├── styles/             # CSS/SCSS- **Leaderboard**: Sortable list of contributors with progress tracking

- Medal badges (🥇🥈🥉) for top 3 contributors

- Click any user to view detailed statistics│   │   ├── App.vue             # Root component- **Mini Tabs**: View In Progress, Completed, and Defunct stories



#### 3. **Mini Tabs Panel**│   │   └── main.js             # Entry point- **User Details**: Click any contributor to see detailed stats



- **In Progress**: Stories currently being written│   ├── vite.config.js          # Vite config

- **Completed**: Finished stories

- **Defunct**: Abandoned or archived stories│   ├── package.json            # Dependencies### 5. Start Writing! ✍️

- Each story shows: title, word count, progress bar, contributor avatars

- Click to expand for full excerpt and contributor details│   └── tsconfig.json           # TypeScript config



#### 4. **Filters**│Click "Write Story" in the dashboard or go directly to the editor!



- Filter by project├── backend/                     # Express backend

- Filter by date range (Last 7/30/90 days or All Time)

- Clear filters button│   ├── server.js               # Main server file---



### Navigation│   ├── database.js             # Database service



- **Dashboard** → **Write Story** button navigates to editor│   ├── storage.js              # Storage service## 📊 Dashboard Features

- **Editor** → **Back** button (top-left) returns to dashboard

- Automatic redirect to dashboard after successful story submission│   ├── auth-service.js         # Auth logic



### Responsive Design│   ├── auth-middleware.js      # Auth middleware### Overview



The dashboard is fully responsive and optimized for:│   ├── auth-schema.sql         # Database schema

- **Desktop**: Full 2-column layout with all features

- **Tablet**: Adjusted layouts with priority content│   ├── storyflow.db            # SQLite databaseThe StoryFlow dashboard provides comprehensive analytics and tracking for your collaborative story-writing project.

- **Mobile**: Stacked single-column layout with simplified views

│   ├── stories/                # Compressed stories

### Configuration

│   └── package.json            # Dependencies### Key Components

Dashboard configuration can be adjusted in `frontend/src/config.ts`:

│

```typescript

PROJECT_TARGET_WORDS: 50000,  // Target words per contributor├── scripts/                     # Utility scripts#### 1. **Top KPI Bar**

STATUS_THRESHOLDS: {

  AHEAD: 100,         // >= 100%│   └── adapt-theme-bulma.js   # Theme adaptation

  ON_TRACK_MIN: 60,   // 60-99%

  AT_RISK_MIN: 30,    // 30-59%│- **Top Progress**: Leading contributor's percentage towards 50k target

  BEHIND: 0,          // < 30%

}├── package.json                 # Root dependencies- **Total Words**: Aggregate word count across all contributors

```

├── README.md                    # Complete documentation- **% Goal Achieved**: Overall project progress

Color themes are defined in `frontend/src/styles/tokens.scss` and can be customized.

└── render.yaml                  # Render config- **Active Texts**: Number of stories currently in progress

---

```

## 🌐 Production Deployment

#### 2. **Leaderboard**

**Deploy to production in ~20 minutes with $0/month hosting!**

### Tech Stack

### Deployment Checklist

- Ranked list of contributors by total word count

#### 1. Supabase Setup (Database) - 5 minutes

| Layer | Technology | Purpose |- Sortable by words or percentage

- [ ] Go to [supabase.com](https://supabase.com) → Create free account

- [ ] Create new project: `storyflow`|-------|-----------|---------|- Color-coded status badges:

- [ ] Go to **SQL Editor** → Run `backend/supabase-schema.sql`

- [ ] Go to **Settings** → **API** → Copy URL and anon key| **Frontend** | Vue 3 + Vite + TypeScript | Reactive UI & fast builds | - 🟢 **Ahead** (≥100%): ≥ 50,000 words



#### 2. Cloudflare R2 Setup (Storage) - 5 minutes| **Backend** | Express.js | REST API server | - 🔵 **On Track** (60-99%): 30,000-49,999 words



- [ ] Go to [cloudflare.com](https://cloudflare.com) → Create free account| **Database** | SQLite/Supabase | Metadata storage | - 🟡 **At Risk** (30-59%): 15,000-29,999 words

- [ ] Go to **R2 Object Storage** → Create bucket: `storyflow-stories`

- [ ] **Manage R2 API Tokens** → Create token with Read/Write permissions| **Storage** | Filesystem/R2 | Compressed content | - 🔴 **Behind** (<30%): < 15,000 words

- [ ] Copy: Account ID, Access Key ID, Secret Access Key

| **Compression** | Pako (gzip) | Lossless compression |- Medal badges (🥇🥈🥉) for top 3 contributors

#### 3. Render Deployment (Hosting) - 10 minutes

| **Auth** | JWT + bcrypt | Secure authentication |- Click any user to view detailed statistics

- [ ] Push code to GitHub repository

- [ ] Go to [render.com](https://render.com) → Create free account| **State** | Pinia | Frontend state management |

- [ ] **New** → **Web Service** → Connect your GitHub repo

- [ ] Configure:| **Hosting** | Render | Free web service |#### 3. **Mini Tabs Panel**

  - **Name**: `storyflow`

  - **Environment**: `Node`| **Styling** | Bulma + Custom SCSS | Responsive design |

  - **Build Command**: `cd frontend && npm install && npm run build && cd ../backend && npm install`

  - **Start Command**: `cd backend && npm start`- **In Progress**: Stories currently being written

  - **Plan**: Free

---- **Completed**: Finished stories

#### 4. Add Environment Variables

- **Defunct**: Abandoned or archived stories

In Render dashboard → **Environment**, add:

## 🏗️ Architecture- Each story shows:

```env

NODE_ENV=production- Title and word count

PORT=3000

DB_TYPE=supabase### Local Development - Progress bar towards 50k target

SUPABASE_URL=https://xxxxx.supabase.co

SUPABASE_ANON_KEY=eyJhbGci...- Contributor avatars

STORAGE_TYPE=cloudflare-r2

R2_ACCOUNT_ID=your_account_id````- Click to expand for full excerpt and contributor details

R2_ACCESS_KEY_ID=your_access_key

R2_SECRET_ACCESS_KEY=your_secret_key┌─────────────────────────────────────────────────────────────┐

R2_BUCKET_NAME=storyflow-stories

R2_PUBLIC_URL=https://pub-xxxxx.r2.dev│  Frontend (Vue 3 + Vite)  →  Backend (Express)  →  SQLite   │#### 4. **Filters**

JWT_SECRET=your-super-secret-key-min-32-chars

```│  localhost:5173              localhost:3000        + Files  │



#### 5. Deploy! 🚀└─────────────────────────────────────────────────────────────┘- Filter by project



1. Click **Create Web Service**```- Filter by date range (Last 7/30/90 days or All Time)

2. Wait ~5 minutes for deployment

3. Your app is live at `https://storyflow.onrender.com`!- Clear filters button



---### Production



## ⚙️ Configuration### Environment Variables````



#### Local Development (.env)┌─────────────────────────────────────────────────────────────┐- **Dashboard** → **Write Story** button navigates to editor



```env│ Frontend (Vue 3) → Backend (Express) → Supabase + R2 │- **Editor** → **Back** button (top-left) returns to dashboard

NODE_ENV=development

PORT=3000│ Render CDN Render Server Cloud Storage │- Automatic redirect to dashboard after successful story submission

DB_TYPE=sqlite

STORAGE_TYPE=filesystem└─────────────────────────────────────────────────────────────┘

JWT_SECRET=your-super-secret-key-min-32-chars

```````### Responsive Design



#### Production (Render)



```env---The dashboard is fully responsive and optimized for:

NODE_ENV=production

PORT=3000

DB_TYPE=supabase

SUPABASE_URL=https://xxxxx.supabase.co## 📊 Features- **Desktop**: Full 2-column layout with all features

SUPABASE_ANON_KEY=eyJhbGci...

STORAGE_TYPE=cloudflare-r2- **Tablet**: Adjusted layouts with priority content

R2_ACCOUNT_ID=your_account_id

R2_ACCESS_KEY_ID=your_access_key### Editor Features- **Mobile**: Stacked single-column layout with simplified views

R2_SECRET_ACCESS_KEY=your_secret_key

R2_BUCKET_NAME=storyflow-stories

R2_PUBLIC_URL=https://pub-xxxxx.r2.dev

JWT_SECRET=your-super-secret-key-min-32-chars- **Typewriter Mode**: Immersive writing experience with retro styling### Mock Data

```

- **Auto-Expanding Textarea**: Grows as you type

---

- **Real-time Word Count**: Instant feedback on word count

- **Validation**: 1000-5000 word range enforcement

- **Auto-Save**: Drafts saved automatically

- **Compression**: Content compressed with gzip before storage

### Health Check

```http

GET /api/health

```

- Register a new user via API

```bash

curl -X POST http://localhost:3000/api/auth/register \

  -H "Content-Type: application/json" \

  -d '{

    "username": "testuser",

    "email": "test@example.com",

    "password": "password123",

    "displayName": "Test User"

  }'

```

**Response:**

```json

{ "success": true, "message": "User registered successfully." }

```

- Login to obtain JWT token

```bash

curl -X POST http://localhost:3000/api/auth/login \

  -H "Content-Type: application/json" \

  -d '{

    "username": "testuser",

    "password": "password123"

  }'

```

**Response:**

```json

{ "accessToken": "jwt.token.here", "expiresIn": 3600 }

```

- Get current user details

```bash

curl http://localhost:3000/api/auth/me \

  -H "Authorization: Bearer jwt.token.here"

```

**Response:**

```json

{ "id": 1, "username": "testuser", "email": "test@example.com" }

```

- Submit a new story

```http

POST /api/stories

Content-Type: application/json

```

```json

{

  "title": "My First Story",

  "content": "Once upon a time...",

  "wordCount": 1000

}

```

**Response:**

```json

{ "success": true, "message": "Story submitted successfully.", "storyId": 123 }

```

- Get story details

```http

GET /api/stories/123

```

**Response:**

```json

{

  "id": 123,

  "title": "My First Story",

  "content": "Once upon a time...",

  "wordCount": 1000,

  "status": "draft"

}

```

- Publish a draft story

```http

POST /api/stories/123/publish

```

**Response:**

```json

{ "success": true, "message": "Story published successfully." }

```

- Get dashboard summary

```http

GET /api/dashboard/summary

```

**Response:**

```json

{

  "totalWords": 5000,

  "goalProgress": 10,

  "activeTexts": 3

}

```

- Get contributor stats

```http

GET /api/contributors/stats

```

**Response:**

```json

[

  {

    "username": "testuser",

    "totalWords": 1000,

    "contributions": 5

  }

]

```

## 📊 Storage & Performance

## 🛠️ API Endpoints

### Compression Efficiency

````

- **Average Compression**: **47%** (gzip)

- **Sample Story**: 9,290 bytes → 4,357 bytes compressed

**Response:**

```json

{

  "status": "healthy",

  "environment": "development",

  "database": {

    "totalStories": 0,

    "dbType": "sqlite"

  },

  "storage": {

    "type": "filesystem",

    "location": "/path/to/backend/stories"

  },

  "timestamp": "2025-10-31T..."

}

```

### Authentication Endpoints

| Endpoint | Method | Auth | Description |

|----------|--------|------|-------------|

| `/api/auth/register` | POST | No | Register new user |

| `/api/auth/login` | POST | No | Login user |

| `/api/auth/me` | GET | Yes | Get current user |

| `/api/auth/logout` | POST | Yes | Logout (client clears token) |

| `/api/auth/profile` | PUT | Yes | Update user profile |

### Story Endpoints

| Endpoint | Method | Auth | Description |

|----------|--------|------|-------------|

| `/api/stories` | GET | No | List root stories |

| `/api/stories` | POST | Yes | Create new story |

| `/api/stories/:id` | GET | No | Get story details |

| `/api/stories/:flowId/draft` | POST | Yes | Save draft |

| `/api/stories/:flowId/publish` | POST | Yes | Publish draft |

| `/api/texts` | GET | No | Get texts with contributors |

| `/api/dashboard/summary` | GET | No | Get dashboard summary |

| `/api/contributors/stats` | GET | No | Get contributor stats |

## 🧪 Running End-to-End Tests

This project uses [Playwright](https://playwright.dev/) for end-to-end (E2E) testing to ensure the application works as expected from a user's perspective.

### Prerequisites

1.  **Running Backend Server**: The E2E tests require the backend server to be running to handle API requests for authentication and data.
2.  **Running Frontend Server**: The tests run against the development frontend server.

### Setup and Execution

1.  **Start the Backend Server**:
    Open a terminal, navigate to the `backend` directory, and run the development server:
    ```bash
    cd backend
    npm run dev
    ```
    The backend will start on `http://localhost:3000`.

2.  **Start the Frontend Server**:
    In a separate terminal, navigate to the `frontend` directory and run the development server:
    ```bash
    cd frontend
    npm run dev
    ```
    The frontend will start on `http://localhost:5173` (or the next available port).

3.  **Run the E2E Tests**:
    Once both servers are running, open a third terminal, navigate to the `frontend` directory, and execute the Playwright tests:
    ```bash
    cd frontend
    npx playwright test
    ```

4.  **View Test Results**:
    After the tests complete, you can view a detailed HTML report:
    ```bash
    npx playwright show-report
    ```
---

## 📝 Recent Updates

### Version 1.2.0 - Authentication & Bug Fixes (Nov 1, 2025)

**Fixed:**
- ✅ Contributors showing "0 words (0%)" - Now displays correct word counts
- ✅ Database schema alignment for user tracking
- ✅ API interceptor for automatic authentication headers

**Added:**
- ✅ JWT authentication system with bcrypt password hashing
- ✅ User registration and login pages
- ✅ Pinia state management for authentication
- ✅ Route guards for protected pages
- ✅ User dropdown menu in navigation
- ✅ Session persistence across page refreshes

**Changed:**
- ✅ Updated API endpoints to support authentication
- ✅ Improved error handling and user feedback
- ✅ Enhanced security with token-based auth

### Version 1.1.0 - Dashboard Implementation (Oct 31, 2025)

**Added:**
- ✅ Complete dashboard with KPI cards
- ✅ Leaderboard with sorting and badges
- ✅ Status tabs with filtering
- ✅ Real-time statistics
- ✅ Responsive mobile design

### Version 1.0.0 - Initial Release (Oct 2025)

**Features:**
- ✅ Story editor with word validation
- ✅ Gzip compression
- ✅ Database integration
- ✅ File storage

---

## 🎯 Roadmap

### Short Term (In Progress)
- [x] Add JWT authentication
- [x] Add user registration & login
- [x] Fix contributor tracking
- [ ] Add email verification
- [ ] Add password reset flow

### Medium Term
- [ ] Add user profile customization
- [ ] Add advanced search
- [ ] Add story templates
- [ ] Add real-time collaboration
- [ ] Add comment system

### Long Term
- [ ] Add recommendation engine
- [ ] Add analytics dashboard
- [ ] Add mobile app
- [ ] Add offline support
- [ ] Add AI writing assistant

---

## 🤝 Support

- **GitHub Issues**: https://github.com/yourusername/storyflow/issues
- **Discussions**: https://github.com/yourusername/storyflow/discussions
- **Email**: support@storyflow.com

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## ✨ Acknowledgments

- **Vue.js** for the amazing frontend framework
- **Express.js** for the lightweight backend
- **Bulma** for the beautiful CSS framework
- **Supabase** for database hosting
- **Cloudflare** for R2 storage
- **Render** for web hosting
- All contributors and users!

---

**Happy writing! 🎉**

*Last Updated: November 1, 2025*
*Version: 1.2.0*
````````
