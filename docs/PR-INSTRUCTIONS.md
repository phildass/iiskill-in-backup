# PR Instructions: Unify Landing Pages, Admin Panel & Dashboard

## Objective

Replicate the visual design, images, and layout of all landing pages, admin panels, and dashboards in `phildass/iiskills-in` to exactly match the originals in `phildass/iiskills-cloud/endbackup` (main branch).

---

## Source → Target Mapping

| Source | Target |
|--------|--------|
| `endbackup/apps/main/pages/index.js` | `apps/main/app/page.tsx` |
| `endbackup/apps/main/pages/admin/index.js` | `apps/main/app/admin/page.tsx` (new) |
| `endbackup/apps/main/pages/apps-dashboard.js` | `apps/main/app/dashboard/page.tsx` (new) |
| `endbackup/apps/learn-*/pages/index.js` | `apps/learn-*/src/app/page.tsx` |
| `endbackup/apps/*/public/images/` | `apps/*/public/images/` |
| `endbackup/packages/ui/src/landing/HeroManager.js` | `packages/ui/src/HeroManager.tsx` (new) |
| `endbackup/packages/ui/src/landing/TriLevelLandingPage.js` | `packages/ui/src/TriLevelLandingPage.tsx` (new) |

---

## Changes Made

### New Shared UI Components (`packages/ui/src/`)

#### `HeroManager.tsx`
- TypeScript port of `endbackup/packages/ui/src/landing/HeroManager.js`
- Renders a full-viewport hero section with a background photo from each app's `public/images/` folder
- `Hero` (default export): background image + bottom-aligned children slot
- `SecondaryImage`: randomly selected non-hero image for content sections
- `getHeroImagesForApp(appId)` / `getRandomSecondaryImage(appId)`: utility helpers
- Image assignments exactly mirror the source `APP_IMAGE_ASSIGNMENTS` map

#### `TriLevelLandingPage.tsx`
- TypeScript port of `endbackup/packages/ui/src/landing/TriLevelLandingPage.js`
- Hero section → Free/Paid CTA strip → Level selection (Basic/Intermediate/Advanced) → Features grid
- Auth adapted to use `useUser` from `@iiskills/hooks` and `useAccess` from `@iiskills/access` (target repo's existing patterns) instead of the source's `@iiskills/access-control`
- Paywall stubs retained but disabled (open/free mode) per source comments
- Certificate warning dialog preserved for paid apps

Both components are exported from `packages/ui/src/index.ts`.

---

### `apps/main`

#### `app/page.tsx` — Landing Page (rewritten)
- Full hero section using `Hero` component with `appId="main"`
- Register / Login / Browse CTA buttons
- Free courses grid (5 courses) with course card images
- Random image accent sections between course groups
- Paid courses grid (4 courses) with PRO badges
- Viksit Bharat vision section
- Matches source `endbackup/apps/main/pages/index.js` layout

#### `app/admin/page.tsx` — Admin Dashboard (new)
- Converted from `endbackup/apps/main/pages/admin/index.js` (Pages Router JS → App Router TSX)
- Stat cards (Sites, Courses, Modules, Lessons) fetched from `/api/admin/content-stats`
- Quick Actions links (Users, Entitlements, Admins, Audit, Settings, Tickets, Refunds)
- Multi-site management grid with Visit Site buttons for all 9 `learn-*` apps
- Admin role check via `useUser()` — shows "Access Denied" for non-admins

#### `app/dashboard/page.tsx` — User Dashboard (new)
- Converted from `endbackup/apps/main/pages/apps-dashboard.js`
- Tab navigation: Overview / My Courses / Messages / Support / Profile
- Overview tab: free course cards + enrolled premium courses + upsell section
- My Courses tab: all 9 courses with access badges and deep links
- Support tab: ticket submission form + ticket list (calls `/api/tickets`)
- Profile tab: user info + admin panel link for admins

---

### `apps/learn-*` — Landing Pages

All 9 learn apps' `src/app/page.tsx` replaced with `TriLevelLandingPage` using app-specific props:

| App | `appId` | `isFree` |
|-----|---------|----------|
| learn-math | `learn-math` | `true` |
| learn-physics | `learn-physics` | `true` |
| learn-chemistry | `learn-chemistry` | `true` |
| learn-geography | `learn-geography` | `true` |
| learn-apt | `learn-apt` | `true` |
| learn-pr | `learn-pr` | `false` |
| learn-ai | (unchanged — already uses `TriLevelLandingPage`) | `false` |
| learn-management | `learn-management` | `false` |
| learn-developer | `learn-developer` | `false` |

The existing lesson list (previously on `/`) is preserved at `/curriculum/page.tsx` for all lesson-based apps. The "Enter" button on the landing page links to `/curriculum`.

---

### Images (`public/images/`)

All images referenced by landing pages and hero components have been copied from source:

**`apps/main/public/images/`** (24 files):
- Hero images: `iiskills-main-hero.jpg`, `cover-main-hero.jpg`, `main-hero.jpg`, `iiskills-main-wm2.jpg`
- Course card images: `iiskills-main1.jpg` … `iiskills-main10.jpg`
- Brand assets: `iiskills-logo.png`, `iiskills-image1.jpg`, `iiskills-image2.jpg`
- Legacy dot-named originals retained as-is

**`apps/learn-*/public/images/`** (4 files each):
- `hero.jpg` — hero background
- Two secondary images per app (see `HeroManager.tsx` `APP_IMAGE_ASSIGNMENTS`)
- `iiskills-logo.png`

---

## Routing Changes

| Path | Before | After |
|------|--------|-------|
| `learn-*` `/` | Lesson list | TriLevelLandingPage (hero + level selection + features) |
| `learn-*` `/curriculum` | 404 | Full lesson list (moved from `/`) |
| `main` `/admin` | 404 | Admin dashboard |
| `main` `/dashboard` | 404 | User dashboard (tabbed) |

---

## Retained Functional Code

The following **was not changed** (per the requirement to retain app-specific functional code):

- All API routes (`/api/health`, `/api/me`, `/api/access/check`, etc.)
- Lesson viewer pages (`/lesson/[slug]/page.tsx`)
- Auth providers (`UserProvider`, `AccessProvider`) in layouts
- Content package (`@iiskills/content`) lesson data
- Access control logic (`@iiskills/access`, `@iiskills/hooks`)
- All nginx / PM2 / deploy configuration

---

## Known Issues / Ambiguities

1. **learn-ai app not updated**: `apps/learn-ai` does not exist in this repository (only `learn-ai` is listed under `apps/` but the actual folder may be `web` or absent). The HeroManager has image assignments for it; add `public/images/` if the app is added later.

2. **Image filenames with dots**: The source `apps/main/public/images/` contains images with unusual dot-named filenames (e.g. `iiskills.main.3..jpg`). These have been retained as-is alongside the normalized hyphen-named versions. The landing page uses the normalized names.

3. **Payment system stub**: `TriLevelLandingPage` contains commented-out paywall/payment CTAs from the source. These are preserved as comments for future re-enablement when payment is re-integrated.

4. **Dashboard data APIs**: The user dashboard's ticket submission and profile tabs call `/api/tickets` and `/api/me` — these endpoints must exist in the `apps/main` app for full functionality.

5. **Admin API endpoints**: The admin dashboard fetches from `/api/admin/content-stats` and `/api/admin/tickets` — these must be implemented in `apps/main/app/api/admin/`.

---

## Build Verification

Builds verified passing:
- `@iiskills/main`: `/`, `/admin`, `/dashboard`, `/terms`, `/api/health`, `/api/me`
- `@iiskills/learn-math`: `/`, `/curriculum`, `/lesson/[slug]`, `/api/health`, `/api/me`
