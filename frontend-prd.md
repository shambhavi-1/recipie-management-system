# Frontend PRD — Recipe Management System
**Stack:** React 18 + Vite · Tailwind CSS · Zustand · React Query · Socket.io-client  
**Version:** v2.0 · CTCS-128

---

## 1. Design Language

### Aesthetic Direction
Warm editorial — clean cream whites, deep forest greens, and saffron amber accents. Feels like a premium food magazine, not a generic SaaS dashboard. Generous whitespace, strong typographic hierarchy, tactile micro-interactions.

### Typography
| Role | Font | Weight | Size |
|---|---|---|---|
| Display / Headings | Playfair Display | 400 italic, 700 | 2xl–5xl |
| Body / UI | Inter Variable | 400, 500, 600 | sm–base |
| Monospace / Tags | JetBrains Mono | 400, 500 | xs–sm |

### Color Tokens
```css
--color-cream:    #faf9f7   /* page background */
--color-surface:  #ffffff   /* cards, modals */
--color-border:   #e5e2dd   /* dividers, inputs */
--color-ink:      #1a1816   /* primary text */
--color-muted:    #6b6760   /* captions, meta */
--color-saffron:  #e8623a   /* primary CTA, active states */
--color-forest:   #2d5a3d   /* secondary, categories */
--color-amber:    #d4914a   /* ratings, highlights */
--color-error:    #c95b5b
--color-success:  #4a9d6f
```

### Spacing & Shape
- Base unit: `4px`. Scale: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96
- Border radius: `8px` (inputs, tags) · `12px` (cards) · `16px` (modals) · `9999px` (pills)
- Shadows: `0 1px 4px rgba(0,0,0,.06)` (card rest) · `0 8px 24px rgba(0,0,0,.10)` (card hover/modal)

---

## 2. Animation & Motion

All animations follow a **"intentional and fast"** principle — nothing spins or bounces without purpose.

### Global Easing
```css
--ease-out:    cubic-bezier(0.0, 0, 0.2, 1)   /* most UI interactions */
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1) /* modals, drawers */
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1)   /* page transitions */
```

### Animation Catalogue

| Interaction | Effect | Duration |
|---|---|---|
| Page route change | Fade + 8px slide up | 220ms ease-out |
| Card hover | `translateY(-4px)` + shadow deepen | 180ms ease-out |
| Button press | `scale(0.97)` | 100ms ease-out |
| Modal open | Scale `0.95→1` + fade in | 240ms ease-spring |
| Modal close | Scale `1→0.95` + fade out | 180ms ease-out |
| Toast notification | Slide in from top-right | 300ms ease-spring |
| Skeleton loader | Shimmer left→right | 1.4s infinite |
| Star rating hover | Individual star scale `1→1.2` | 120ms ease-out |
| Follow button | Background fill sweep | 200ms ease-out |
| Notification bell | Bounce on new event | 600ms ease-spring, 1 cycle |
| Recipe card image | Zoom `1→1.05` on card hover | 300ms ease-out |
| Nav link underline | Width `0→100%` | 150ms ease-out |
| Drawer / sidebar | Slide in from left | 280ms ease-spring |
| Accordion expand | Height animate + chevron rotate 180° | 200ms ease-out |
| Pagination change | Cross-fade between grids | 180ms ease-in-out |
| Cook mode step | Slide + fade (directional) | 260ms ease-out |
| Timer ring | SVG stroke-dashoffset animate | 1s linear ticks |
| Scroll progress bar | Width follows scroll position | live |
| Hero scroll | Parallax background `0.4x` rate | live |

### Reduced Motion
All animations respect `prefers-reduced-motion: reduce`. Transitions collapse to instant opacity-only fades.

---

## 3. Global Layout

```
┌─────────────────────── HEADER (sticky, 64px) ───────────────────────┐
│ Logo    Explore · Recipes · Feed        🔔  ☀/🌙  [Avatar ▾]       │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────── MAIN (min-height: calc(100vh - 128px)) ──────┐
│  max-width: 1280px · auto margins · px-6 (mobile) px-12 (desktop)  │
│  <Outlet /> — page content renders here                             │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────── FOOTER (64px) ───────────────────────────────┐
│ Logo + tagline   Quick links   Newsletter   Social   © Legal        │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 4. Header Component

### Behaviour
- **Sticky** with `backdrop-filter: blur(12px)` + subtle border-bottom on scroll
- **Transparent** at page top on Hero pages (Home, Explore), transitions to solid cream on scroll
- Collapses to **48px** on scroll-down, expands back on scroll-up (desktop only)

### States

| State | Left | Center | Right |
|---|---|---|---|
| Guest | Logo | Explore · Recipes | Sign In · Get Started |
| User (Free) | Logo | Explore · Recipes · Feed | 🔔 · Theme · Avatar ▾ |
| User (Pro+) | Logo | + Collections · Meal Plan | 🔔 (badge) · Theme · Avatar ▾ |
| Admin | Logo | + Admin Panel | 🔔 · Theme · Avatar ▾ (purple ring) |
| Chef | Logo | same as Pro | Avatar with gold ring |
| Mobile ≤768px | Logo | — | 🔔 (if authed) · ☰ |

### Avatar Dropdown
```
┌────────────────────────┐
│ 👤 Display Name        │
│    email@example.com   │
├────────────────────────┤
│ My Recipes             │
│ Dashboard              │
│ Collections            │  ← Pro+ only
│ Meal Plan              │  ← Pro+ only
├────────────────────────┤
│ Profile Settings       │
│ Billing & Plan         │
├────────────────────────┤
│ Sign Out               │
└────────────────────────┘
```

---

## 5. Page Specifications

### 5.1 Home / Landing

**Sections (top to bottom):**

1. **Hero** — Full-viewport, background: radial gradient cream→warm white. Large serif headline + subtext + search bar + two CTAs. Animated floating recipe card thumbnails in background (subtle, opacity 0.15, slow drift).
2. **Category Pills** — Horizontally scrollable row of icon + label pills. Tap to jump to `/recipes?category=`.
3. **Trending Recipes** — Horizontal scroll carousel. Cards with hover lift + image zoom.
4. **How It Works** — 3-column grid with numbered steps and illustrations.
5. **Featured Chef** — Dark section (forest green bg), chef photo, quote, recipe count.
6. **Newsletter CTA** — Centered email input + button. Saffron accent background strip.

---

### 5.2 Recipe Browser (`/recipes`)

**Layout:**
```
┌── Filters Sidebar (240px, sticky) ──┬──── Recipe Grid ─────────────────┐
│ Search bar                          │  Sort bar: [Newest ▾] [Grid/List] │
│ Category (radio)                    │                                    │
│ Difficulty (checkboxes)             │  [Card] [Card] [Card]              │
│ Max Time (range slider)             │  [Card] [Card] [Card]              │
│ Min Rating (star picker)            │                                    │
│ Dietary (multi-select tags)         │  Pagination                        │
└─────────────────────────────────────┴────────────────────────────────────┘
```

**Mobile:** Filter sidebar hidden → "Filters" button opens **bottom sheet** with the same controls.

**Recipe Card:**
- Image (aspect 4:3, `object-fit: cover`, zoom on hover)
- Category badge (top-left overlay)
- Bookmark icon (top-right, fills on click with scale animation)
- Title (Playfair, 2 lines max with ellipsis)
- Author avatar + name
- ⭐ Rating · 🕐 Cook time · 💬 Comments
- Chef badge if author is verified

---

### 5.3 Recipe Detail (`/recipes/:slug`)

**Desktop 2-column layout:**
```
Left (65%)                           Right (35%, sticky top-24)
──────────────────────────────       ────────────────────────────
Hero image (16:9)                    Author card + Follow button
Title + meta row                     Star Rating widget
Category · Time · Difficulty         Nutrition facts panel
Video player (if attached)           Related recipes (3 cards)
                                     Export button (PDF)
Ingredients tab | Instructions tab
[Ingredients list]

Comments section
  └─ ThreadedComment
      └─ Reply (indented)
```

**Mobile:** Single column. Fixed bottom bar with **Rate** + **Bookmark** + **Cook Mode** buttons.

---

### 5.4 Create / Edit Recipe (`/recipes/create`, `/recipes/:slug/edit`)

**Multi-step form with progress stepper:**

```
● Basics ──── ○ Details ──── ○ Ingredients ──── ○ Instructions ──── ○ Media
```

| Step | Fields | Notes |
|---|---|---|
| 1. Basics | Title, Description, Category, Tags, Difficulty | Slug auto-generated |
| 2. Details | Prep time, Cook time, Servings, Dietary tags | Number inputs with unit labels |
| 3. Ingredients | Dynamic list — Name, Qty, Unit, Notes | Add/remove rows, drag to reorder |
| 4. Instructions | React Quill rich-text editor | Toolbar: bold, italic, ol, ul, h3 |
| 5. Media | Image upload (drag-drop, multi), Video upload (Pro+) | Image preview + reorder, upload progress bar |

**Auto-save:** Draft saved to DB every 30s (debounced). "Saved" indicator in stepper.

---

### 5.5 User Dashboard (`/dashboard`)

**Stat cards row (4 across desktop, 2×2 tablet, 1 mobile):**
- Total Recipes · Avg Rating · Total Comments · Profile Views

**Charts (Recharts):**
- `LineChart` — Recipes added per day (last 30 days)
- `BarChart` — Rating distribution (1–5 stars)
- `PieChart` — Engagement breakdown (comments vs bookmarks vs shares)

**Tables:**
- Top performing recipes (sortable: rating, views, comments)
- Recent activity log

**Export row:** PDF report · CSV download

---

### 5.6 Live Cooking Mode (`/recipes/:slug/cook`)

Full-screen overlay, dark theme, no header/footer.

```
┌─── Progress bar (top, thin saffron) ──────────────────────────────┐
│                                                                    │
│  Step 2 of 7                              [≡ Ingredients]         │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐     │
│  │  Add the olive oil to the pan and heat on medium flame.  │     │
│  │  Season generously with salt and black pepper.           │     │
│  └──────────────────────────────────────────────────────────┘     │
│                                                                    │
│        ╔══════════════════╗                                        │
│        ║  ⏱  4:32         ║  ← SVG ring timer                    │
│        ╚══════════════════╝                                        │
│        [Start]  [Pause]  [Reset]                                   │
│                                                                    │
│  ← Previous                                        Next →         │
│                                                                    │
│                              [Exit]                                │
└────────────────────────────────────────────────────────────────────┘
```

Step content transitions with directional slide (left→right = forward, right→left = back).

---

### 5.7 Explore / Search (`/explore`)

- **Search bar** — large, centered, autofocus on load. Debounced 250ms. Autocomplete dropdown appears after 2 chars.
- **Trending tags** — pill row below search bar (idle state)
- **Results grid** — same Recipe Card as browser. Matching terms highlighted in title/description (from ES highlight API)
- **Faceted filters** — same sidebar as Recipe Browser

---

### 5.8 Subscribe (`/subscribe`)

**Three-column tier cards**, monthly/annual toggle at top (switches prices with crossfade):

```
┌── Free ─────┐  ┌── Pro ──────┐  ┌── Chef ─────┐
│ ₹0/month    │  │ ₹199/month  │  │ ₹499/month  │
│             │  │ ★ POPULAR   │  │ ✦ CHEF      │
│ Feature ✓   │  │ Feature ✓   │  │ Feature ✓   │
│ Feature ✓   │  │ Feature ✓   │  │ Feature ✓   │
│ Feature ✗   │  │ Feature ✓   │  │ Feature ✓   │
│             │  │             │  │             │
│ [Current]   │  │ [Get Pro]   │  │ [Get Chef]  │
└─────────────┘  └─────────────┘  └─────────────┘
```

Pro card has saffron border + "Most Popular" badge. Chef has pink border.

---

### 5.9 Admin Dashboard (`/admin`)

**Sidebar navigation (240px, collapsible on tablet):**
```
RMS Admin
─────────
📊 Dashboard
📋 Recipes      (pending badge)
🗂 Categories
👥 Users
💬 Comments     (flagged badge)
📦 Subscriptions
📜 Audit Log
```

**Dashboard metrics:** Total users, recipes, MRR, pending queue count — as stat cards.

**Charts:** User growth (AreaChart) · Submissions per day (BarChart) · Revenue by tier (PieChart) · Top creators table.

---

## 6. Component Library

### Button
```
Variants:  primary | outline | ghost | danger | link
Sizes:     sm (32px) | md (40px) | lg (48px)
States:    default | hover | active (scale 0.97) | loading (spinner replaces icon) | disabled
```

### Input
- 44px height, `border: 1px solid --color-border`, `border-radius: 8px`
- Focus: `border-color: --color-saffron`, `box-shadow: 0 0 0 3px rgba(232,98,58,.12)`
- Error: red border + helper text below
- Icons: left/right slot support

### RecipeCard
- Hover: `translateY(-4px)` + shadow + image zoom
- Skeleton: shimmer placeholder while loading
- Bookmark: heart icon, filled saffron on toggle with scale pop

### StarRating
- Hover previews fill state progressively
- Half-star support (display only; input rounds to nearest)
- Keyboard: arrow keys navigate, Enter to confirm

### NotificationBell
- Badge: red pill with count, max "99+"
- Dropdown (380px): last 5 notifications + "See all" link
- New notification: bell bounce animation + badge increment
- Read items: reduced opacity

### TierGate
Wraps Pro+/Chef-only content. Shows upgrade CTA card if tier is insufficient.
```
┌─────────────────────────────────────────┐
│  🔒  This feature requires Pro          │
│  Upgrade to upload cooking videos and   │
│  create unlimited collections.          │
│                   [View Plans →]        │
└─────────────────────────────────────────┘
```

### Toast Notifications
- Top-right, stacks vertically
- Types: success (green) · error (red) · info (blue) · warning (amber)
- Auto-dismiss: 4s. Hover pauses timer.
- Slide in from right, fade + slide out

### Modal
- Backdrop: `rgba(0,0,0,0.45)` with blur
- Content: scale 0.95→1 spring animation
- Trap focus, ESC to close, backdrop click to close
- Sizes: sm (400px) · md (560px) · lg (720px) · full

---

## 7. Responsiveness

| Breakpoint | Width | Key Changes |
|---|---|---|
| xs | 0–479px | 1-col grid, bottom-sheet filters, full-width forms |
| sm | 480–767px | 2-col recipe grid, compact cards |
| md | 768–1023px | Hamburger nav, 2-col dashboard, collapsible admin sidebar |
| lg | 1024–1279px | Full nav, 3-col recipe grid, 2-col detail layout |
| xl | 1280px+ | 4-col recipe grid, full sidebar widths |

**Mobile-specific rules:**
- Touch targets ≥ 44×44px
- Form inputs: `font-size: 16px` minimum (prevents iOS zoom)
- Fixed bottom action bar on Recipe Detail (Rate · Bookmark · Cook Mode)
- Bottom sheet for filters instead of sidebar
- Swipe-to-dismiss on modals and drawers
- Sticky header collapses to 48px on scroll-down

---

## 8. State Management

### Zustand Stores

| Store | State held |
|---|---|
| `useAuthStore` | `user`, `isAuthenticated`, `setUser`, `clearUser` |
| `useNotificationStore` | `notifications[]`, `unreadCount`, `add`, `markRead`, `markAllRead` |
| `useThemeStore` | `theme` (`system` / `light` / `dark`), `setTheme` |

### React Query
- Recipes list, recipe detail, categories, user dashboard data — all server state via `useQuery`
- Mutations: create/edit recipe, follow, rate, comment — via `useMutation` with optimistic updates
- Cache time: 5 min for lists, 10 min for detail pages

### Socket.io Integration
```js
// socket/useSocket.js
useEffect(() => {
  socket.on('notification:new', (n) => useNotificationStore.getState().add(n));
  socket.on('recipe:approved',  () => queryClient.invalidateQueries(['my-recipes']));
  socket.on('feed:activity',    (r) => queryClient.setQueryData(['feed'], prepend(r)));
  return () => socket.off(); // cleanup
}, []);
```

---

## 9. Theme System

```js
// tailwind.config.js tokens map to CSS vars
const themes = {
  light: {
    '--color-bg':      '#faf9f7',
    '--color-surface': '#ffffff',
    '--color-ink':     '#1a1816',
    '--color-muted':   '#6b6760',
  },
  dark: {
    '--color-bg':      '#0f0e0d',
    '--color-surface': '#1a1916',
    '--color-ink':     '#f0ede8',
    '--color-muted':   '#8a8780',
  }
}
// Applied via data-theme="dark" on <html>
```

---

## 10. Accessibility

- WCAG 2.1 AA compliance across all components
- All interactive elements have `:focus-visible` ring (3px saffron)
- `aria-live="polite"` on notification bell count
- Skip-to-main link at top of every page
- Color is never the only indicator of state (icons + labels accompany all color signals)
- Cooking mode text minimum 20px, high contrast dark theme

---

## 11. Performance

| Target | Budget |
|---|---|
| LCP | < 2.5s |
| FID / INP | < 100ms |
| CLS | < 0.1 |
| JS bundle (initial) | < 200KB gzipped |
| Image format | WebP (Cloudinary auto-format) |
| Fonts | `display: swap`, subset to Latin |
| Code splitting | Per-route lazy imports via `React.lazy` |
| Recipe images | `loading="lazy"`, blur-up LQIP placeholder |

---

## 12. Routing Structure

```
/                          → Home
/login                     → Login
/register                  → Register
/explore                   → Explore (Elasticsearch)
/recipes                   → Recipe Browser
/recipes/:slug             → Recipe Detail
/recipes/create            → Create Recipe          [protected]
/recipes/:slug/edit        → Edit Recipe            [protected, owner]
/recipes/:slug/cook        → Live Cooking Mode      [protected]
/feed                      → Activity Feed          [protected]
/notifications             → Notification Centre    [protected]
/dashboard                 → User Dashboard         [protected]
/my-recipes                → My Recipes             [protected]
/bookmarks                 → Bookmarks              [protected]
/profile                   → Profile Settings       [protected]
/collections               → My Collections         [protected]
/collections/:id           → Collection Detail      [protected]
/meal-plan                 → Meal Planner           [protected, pro+]
/meal-plan/shopping-list   → Shopping List          [protected, pro+]
/subscribe                 → Plans Page             [protected]
/subscription/success      → Payment Confirmed      [protected]
/subscription/billing      → Billing Portal         [protected]
/users/:username           → Public Profile         [public]
/users/:username/followers → Followers List         [public]
/admin                     → Admin Dashboard        [admin]
/admin/recipes             → Recipe Moderation      [admin]
/admin/categories          → Category Manager       [admin]
/admin/users               → User Management        [admin]
/admin/comments            → Comment Moderation     [admin]
/admin/audit-log           → Audit Log              [admin]
*                          → 404 Not Found
```

---

## 13. Key UX Rules

1. **Never a blank screen** — every async state has a skeleton loader
2. **Optimistic updates** — follow, bookmark, and rating update instantly before server confirms
3. **Error boundaries** — page-level fallback, component-level fallback for widgets
4. **Scroll memory** — browser scroll position restored on back navigation
5. **Empty states** — every empty list has an illustration + action CTA (not just "No results")
6. **Destructive actions** — always require a confirm dialog before delete
7. **Form dirty state** — warn "Unsaved changes" before leaving a partially filled form
8. **Image fallback** — broken images show a food-themed placeholder illustration
9. **Loading hierarchy** — critical content loads first; secondary panels load independently
10. **Feedback on every action** — every mutation shows a toast (success or error)
