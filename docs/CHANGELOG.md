# Changelog — Project One: Life RPG

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [3.1.0] — 2026-07-09

### Added
* Deployed **Progressive Web App (PWA)** capabilities, rendering a Next.js `manifest.ts` manifest and registering a stale-while-revalidate service worker `sw.js` to cache static skeleton assets.
* Created custom shipwreck-themed 404 page (`src/app/not-found.tsx`) and runtime crash page fallback boundaries (`src/app/error.tsx`).
* Added global keyboard **focus-visible outlines** with gold borders and glows.
* Added support for **reduced motion styles** disabling animations and transitions for users with motion sensitivity.
* Deployed `@keyframes compass-float` and `@keyframes wave-float` adding gentle floating animations to map coordinates and background Compass rose details.
* Created the final quality assurance summary report at `docs/QA_REPORT.md`.

### Removed
* Deleted obsolete files from the project workspace to clean up code sanitation:
  * `src/services/JourneyEngine.ts`
  * `src/services/RewardEngine.ts`
  * `src/lib/hooks/useLocalStorage.ts`

---

## [3.0.0] — 2026-07-09

### Added
* Deployed **8 Repository classes** under `src/repositories/` to encapsulate all database accesses.
* Built **StorageMigrationService** in `src/services/` to detect browser `localStorage` datasets, deduplicate entries against active database records, batch insert progress logs, map collectible items, and clear browser cache upon success.
* Integrated Next.js routing **middleware** cookie session proxy guards.
* Added a styled, Wanted Poster authentication portal page at `src/app/login/page.tsx` with tabs for Sign In vs Create Crew.
* Deployed schema SQL migrations including tables, RLS policies, trigger onboarding functions, indexes, and a public `profile_photos` storage bucket.

### Changed
* Refactored `src/lib/store.tsx` to run parallel repository queries on session login, completely removing all remaining `localStorage` dependencies.
* Refactored sub-components inside `src/components/journey/IslandTimeline.tsx` to use React Context hooks rather than binding references to `window.lrpg_store_ref`.
* Configured store setters to write mutations to Supabase in the background, retaining optimistic UI rendering.

---

## [2.3.0] — 2026-07-08

### Added
* Introduced the **Life Vision Engine** (visions categorizations, priority math, vision dashboards, and Settings Vision Manager panel).
* Extended daily briefings to recommend highest-priority vision goals.
* Added streak multiplier bonuses (up to ×3.0 XP) and Will of D. Shield rewards.
