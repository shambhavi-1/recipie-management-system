# Recipe Management System — Full MERN Stack Implementation Plan

A production-grade MERN (MongoDB, Express.js, React 18, Node.js) web application for recipe sharing, discovery, curation, and analytics, based on the [PRD](file:///d:/rms/recipe-management-system-prd.html).

## User Review Required

> [!IMPORTANT]
> **MongoDB Connection**: The PRD requires MongoDB. Do you have:
> - A **MongoDB Atlas** connection string ready? Or should I create a local MongoDB Atlas deployment via Docker?
> - **Cloudinary** credentials for image uploads? (We can stub this initially and use local file storage as a fallback.)

> [!WARNING]
> **Scope**: This is a ~100+ file full-stack application. I'll build it in sequential phases. Each phase will be fully functional before moving on. The full build will take significant time.

> [!IMPORTANT]
> **Tailwind CSS**: The PRD specifies Tailwind CSS for styling. Which version should I use — **Tailwind v3** (stable) or **Tailwind v4** (latest)?

---

## Architecture Overview

```mermaid
graph TB
    subgraph Client["Frontend (React 18 + Vite)"]
        A[React Router v6] --> B[Zustand Store]
        A --> C[React Query]
        C --> D[Axios Instance]
        B --> E[Pages & Components]
        E --> F[Recharts Dashboards]
    end
    
    subgraph Server["Backend (Express.js + Node.js)"]
        G[Routes] --> H[Middleware Stack]
        H --> I[Controllers]
        I --> J[Services Layer]
        J --> K[Mongoose Models]
    end
    
    subgraph DB["Data Layer"]
        L[(MongoDB)]
    end
    
    D -->|HTTP-only Cookie JWT| G
    K --> L
```

---

## Proposed Build Phases

### Phase 1: Project Scaffolding & Backend Foundation
Set up the monorepo structure with `server/` and `client/` directories.

#### [NEW] server/package.json
- Express.js 4, Mongoose, jsonwebtoken, bcryptjs, cookie-parser, cors, helmet, express-rate-limit, express-mongo-sanitize, express-validator, dotenv, multer, pdfkit, json2csv, cloudinary, nodemon

#### [NEW] server/.env.example
- All required environment variables from PRD Section 15

#### [NEW] server/config/db.js
- MongoDB connection with Mongoose, retry logic

#### [NEW] server/config/constants.js
- App-wide constants: roles, statuses, pagination defaults

#### [NEW] server/config/cloudinary.js
- Cloudinary SDK configuration

#### [NEW] server/app.js
- Express app setup: CORS, Helmet, cookie-parser, rate-limiter, mongo-sanitize, JSON parser, routes mounting

#### [NEW] server/server.js
- Entry point: DB connect → start Express

---

### Phase 2: Database Models (8 models)

#### [NEW] server/models/User.model.js
- Fields: displayName, email, password (bcrypt), role (user/admin), status, avatar, bio, socialLinks, bookmarks
- Pre-save hook for password hashing
- Instance method: `matchPassword()`

#### [NEW] server/models/Session.model.js
- Fields: user, token, isValid, userAgent, ip, expiresAt
- TTL index on expiresAt

#### [NEW] server/models/Recipe.model.js
- Full schema per PRD: title, slug, description, author, category, tags, image, ingredients[], instructions, prepTime, cookTime, servings, difficulty, status, viewCount, avgRating, ratingCount
- Text index on title + description + tags
- Pre-save slug generation

#### [NEW] server/models/Category.model.js
- Fields: name, slug, icon, color, order, isActive

#### [NEW] server/models/Rating.model.js
- Fields: recipe, user, value (1-5)
- Compound unique index: recipe + user
- Post-save hook: recompute avgRating on Recipe

#### [NEW] server/models/Comment.model.js
- Fields: recipe, author, content, isFlagged, isDeleted

#### [NEW] server/models/Bookmark.model.js
- Fields: user, recipe (compound unique)

#### [NEW] server/models/ExportLog.model.js
- Fields: user, type, fileName, createdAt

---

### Phase 3: Middleware & Utilities

#### [NEW] server/middleware/auth.middleware.js
- Read JWT from HTTP-only cookie, verify, check Session in DB, attach `req.user`

#### [NEW] server/middleware/role.middleware.js
- `requireRole(...roles)` higher-order middleware

#### [NEW] server/middleware/rateLimiter.js
- Auth routes: 5 attempts per 15 min; General: 100 req/min

#### [NEW] server/middleware/sanitize.js
- express-mongo-sanitize integration

#### [NEW] server/middleware/upload.js
- Multer config: JPEG/PNG/WebP, max 5MB

#### [NEW] server/middleware/validate.js
- express-validator result checker

#### [NEW] server/middleware/errorHandler.js
- Global error handler with PRD response schema

#### [NEW] server/utils/apiResponse.js
- `success()` and `error()` helpers matching `{ success, data, message, meta }`

#### [NEW] server/utils/generateToken.js
- JWT sign helper (access + refresh)

#### [NEW] server/utils/slugify.js
- Title → slug with uniqueness check

#### [NEW] server/utils/paginate.js
- Reusable pagination helper

---

### Phase 4: Backend Routes, Controllers & Services

#### Authentication
- [NEW] server/validators/auth.validator.js
- [NEW] server/services/auth.service.js
- [NEW] server/controllers/auth.controller.js — register, login, logout, me, refresh
- [NEW] server/routes/auth.routes.js

#### Recipes
- [NEW] server/validators/recipe.validator.js
- [NEW] server/services/recipe.service.js
- [NEW] server/controllers/recipe.controller.js — CRUD + search + pagination + trending + my
- [NEW] server/routes/recipe.routes.js

#### Categories
- [NEW] server/controllers/category.controller.js
- [NEW] server/routes/category.routes.js

#### Ratings
- [NEW] server/controllers/rating.controller.js
- [NEW] server/routes/rating.routes.js

#### Comments
- [NEW] server/validators/comment.validator.js
- [NEW] server/controllers/comment.controller.js
- [NEW] server/routes/comment.routes.js

#### Analytics
- [NEW] server/services/analytics.service.js
- [NEW] server/controllers/analytics.controller.js
- [NEW] server/routes/analytics.routes.js

#### Export
- [NEW] server/services/export.service.js
- [NEW] server/controllers/export.controller.js
- [NEW] server/routes/export.routes.js

#### Admin
- [NEW] server/controllers/admin.controller.js
- [NEW] server/routes/admin.routes.js

#### User
- [NEW] server/controllers/user.controller.js
- [NEW] server/routes/user.routes.js

---

### Phase 5: Frontend Scaffolding

#### [NEW] client/ (via Vite + React)
- Initialize with `npx -y create-vite@latest ./` (React template)
- Install: react-router-dom, zustand, @tanstack/react-query, axios, recharts, react-hook-form, zod, @hookform/resolvers, react-hot-toast, lucide-react, react-quill, tailwindcss

#### [NEW] client/src/api/axios.js
- Axios instance with `withCredentials: true`, base URL from env, 401 interceptor

#### [NEW] client/src/api/ (auth.api.js, recipe.api.js, analytics.api.js, admin.api.js)

#### [NEW] client/src/store/useAuthStore.js
- Zustand: user, isAuthenticated, setUser, clearUser

#### [NEW] client/src/store/useRecipeStore.js

#### [NEW] client/src/hooks/ (useAuth.js, useRecipes.js, useDebounce.js)

#### [NEW] client/src/utils/ (formatDate.js, formatRating.js)

#### [NEW] client/src/constants/routes.js

---

### Phase 6: Layout & UI Components

#### Layout Components
- [NEW] client/src/components/layout/Header.jsx — Sticky, auth-aware, hamburger mobile nav
- [NEW] client/src/components/layout/Footer.jsx
- [NEW] client/src/components/layout/Sidebar.jsx — Admin sidebar
- [NEW] client/src/components/layout/MainLayout.jsx — Header + Outlet + Footer

#### UI Primitives
- [NEW] client/src/components/ui/Button.jsx — primary|outline|ghost|danger, sm|md|lg
- [NEW] client/src/components/ui/Input.jsx — Label, error, icons
- [NEW] client/src/components/ui/Modal.jsx — Focus trap, ESC close
- [NEW] client/src/components/ui/Spinner.jsx
- [NEW] client/src/components/ui/Badge.jsx — status|category|tag variants
- [NEW] client/src/components/ui/Card.jsx
- [NEW] client/src/components/ui/Pagination.jsx — Ellipsis support
- [NEW] client/src/components/ui/Dropdown.jsx
- [NEW] client/src/components/ui/StarRating.jsx — Half-star, keyboard
- [NEW] client/src/components/ui/SearchBar.jsx — Debounced 300ms
- [NEW] client/src/components/ui/Toast.jsx — react-hot-toast wrapper
- [NEW] client/src/components/ui/EmptyState.jsx
- [NEW] client/src/components/ui/ConfirmDialog.jsx

#### Auth Guard Components
- [NEW] client/src/components/auth/ProtectedRoute.jsx
- [NEW] client/src/components/auth/AdminRoute.jsx

---

### Phase 7: Pages — Public

- [NEW] client/src/pages/Home.jsx — Hero, search, featured carousel, trending categories, stats
- [NEW] client/src/pages/Login.jsx — Email + password, returnUrl redirect
- [NEW] client/src/pages/Register.jsx — Display name, email, password, confirm
- [NEW] client/src/pages/Recipes.jsx — Searchable, filterable, paginated grid
- [NEW] client/src/pages/RecipeDetail.jsx — Full detail with rating, comments, related recipes
- [NEW] client/src/pages/NotFound.jsx

---

### Phase 8: Pages — Authenticated User

- [NEW] client/src/pages/CreateRecipe.jsx — Multi-step form (5 steps)
- [NEW] client/src/pages/EditRecipe.jsx — Pre-populated multi-step
- [NEW] client/src/pages/UserDashboard.jsx — Personal analytics with Recharts
- [NEW] client/src/pages/Profile.jsx — Avatar, bio, password change
- [NEW] client/src/pages/Bookmarks.jsx — Filterable grid + export
- [NEW] client/src/pages/MyRecipes.jsx — Own recipes with status badges

#### Recipe Components
- [NEW] client/src/components/recipe/RecipeCard.jsx
- [NEW] client/src/components/recipe/RecipeGrid.jsx
- [NEW] client/src/components/recipe/RecipeForm.jsx
- [NEW] client/src/components/recipe/RecipeDetail.jsx
- [NEW] client/src/components/recipe/IngredientList.jsx
- [NEW] client/src/components/recipe/RatingWidget.jsx

#### Dashboard Components
- [NEW] client/src/components/dashboard/StatCard.jsx
- [NEW] client/src/components/dashboard/ActivityChart.jsx
- [NEW] client/src/components/dashboard/RatingDistribution.jsx
- [NEW] client/src/components/dashboard/TopRecipesTable.jsx
- [NEW] client/src/components/dashboard/ExportButton.jsx

---

### Phase 9: Pages — Admin

- [NEW] client/src/pages/admin/AdminDashboard.jsx — System analytics, growth charts
- [NEW] client/src/pages/admin/AdminRecipes.jsx — Moderation queue
- [NEW] client/src/pages/admin/AdminCategories.jsx — Category CRUD
- [NEW] client/src/pages/admin/AdminUsers.jsx — User management
- [NEW] client/src/pages/admin/AdminComments.jsx — Comment moderation

#### Admin Components
- [NEW] client/src/components/admin/ModerationQueue.jsx
- [NEW] client/src/components/admin/CategoryManager.jsx
- [NEW] client/src/components/admin/UserTable.jsx
- [NEW] client/src/components/admin/AdminStatPanel.jsx

---

### Phase 10: App.jsx & Routing

- [NEW] client/src/App.jsx — React Router setup, auth hydration, QueryClientProvider, Toaster
- [NEW] client/src/main.jsx — Root render with StrictMode

---

## Design System (from PRD Section 08)

| Token | Value | Usage |
|-------|-------|-------|
| Primary Font | Inter Variable | Body text, UI labels |
| Display Font | Playfair Display | Headings, recipe titles |
| Mono Font | JetBrains Mono | Code, tags, metadata |
| Primary Color | `#e8623a` (Warm Saffron) | CTAs, active states |
| Secondary | `#2d5a3d` (Deep Forest) | Success, categories |
| Background | `#faf9f7` (Cream White) | App background |
| Surface | `#ffffff` | Cards, modals |
| Border | `#e5e2dd` | Dividers, inputs |
| Text Primary | `#1a1816` | Headings, body |
| Text Muted | `#6b6760` | Captions, metadata |
| Radius MD | 10px | Cards, inputs, buttons |
| Radius LG | 16px | Modals, large cards |

---

## Open Questions

> [!IMPORTANT]
> 1. **MongoDB**: Should I use a local MongoDB Atlas deployment (Docker) or do you have an Atlas connection string?
> 2. **Cloudinary**: Do you have Cloudinary credentials, or should I use local file storage initially?
> 3. **Tailwind version**: v3 (proven stable) or v4 (latest)?
> 4. **Seed Data**: Should I create seed scripts with sample users, categories, and recipes for testing?
> 5. **Build order priority**: Should I complete the entire backend first, or build feature-by-feature (backend route → frontend page)?

---

## Verification Plan

### Automated Tests
- Backend: Start the server, verify all API endpoints return correct response schema
- Frontend: `npm run dev` — verify Vite HMR, page routing, component rendering
- Integration: Test auth flow end-to-end (register → login → create recipe → rate → comment)

### Manual Verification
- Browser testing of all pages at desktop and mobile breakpoints
- Auth flow: cookie inspection in DevTools
- Dashboard charts rendering with mock/seed data
