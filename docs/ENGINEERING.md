# Engineering & Architecture Guide — Project One: Life RPG

This document details the architectural layout, package frameworks, directory structure, global state engine, and Supabase data layer integrations.

---

## 1. Tech Stack
* **Framework**: Next.js 16 (App Router)
* **Compiler**: Turbopack
* **Language**: TypeScript
* **Styling**: Vanilla CSS (Global variables, utility tokens, and component sheets)
* **Database & Auth**: Supabase PostgreSQL + Supabase JS Client & SSR Cookies SDK
* **Icons**: Lucide React

---

## 2. Directory Structure
```
onepiece-project/
├── docs/                     # Engineering & Product Documentation
├── supabase/
│   └── migrations/           # PostgreSQL Schema & Seed Migrations
├── src/
│   ├── app/                  # Next.js App Router Page Routes
│   │   ├── collection/       # Collections Grid Page
│   │   ├── journey/          # Island Timeline Page
│   │   ├── logbook/          # Captain's Logbook Journal
│   │   ├── login/            # Auth Portal Page
│   │   ├── settings/         # Settings Page
│   │   ├── globals.css       # Core Global CSS Design Tokens
│   │   ├── layout.tsx        # Root HTML Layout wrapper
│   │   └── page.tsx          # Cabin Dashboard Main Page
│   ├── components/           # UI & Layout Component Registry
│   │   ├── background/       # Animated Particles Canvas Background
│   │   ├── dashboard/        # HUD, Habit Chains, Visions, Daily Briefing
│   │   ├── intro/            # Startup Sailing Opening Cinematic Animation
│   │   ├── layout/           # AppShell, Sidebar Navigation, MobileNav
│   │   └── ui/               # Cards, Buttons, Toasts, Sliders
│   ├── lib/                  # State Store, Hooks, & Static Seed Data
│   │   ├── store.tsx         # Global React Context State Provider
│   │   └── data.ts           # Game Catalog Static Template Seed Records
│   ├── repositories/         # Supabase Data Access Repository Layer
│   │   ├── PlayerRepository.ts
│   │   ├── SettingsRepository.ts
│   │   ├── TaskRepository.ts
│   │   ├── GoalRepository.ts
│   │   ├── JourneyRepository.ts
│   │   ├── TimelineRepository.ts
│   │   ├── CollectionRepository.ts
│   │   └── RewardRepository.ts
│   ├── services/             # Core Business Logic & Calculations
│   │   ├── EventPipeline.ts
│   │   ├── TaskEngine.ts
│   │   ├── HabitEngine.ts
│   │   ├── HakiEngine.ts
│   │   ├── JourneyService.ts
│   │   └── ...
│   ├── types/                # Unified TypeScript Type Definitions
│   │   └── index.ts
│   ├── utils/                # Supabase SDK Client Factories
│   │   └── supabase/
│   └── middleware.ts         # Route Guards & Session Updater Proxy
```

---

## 3. Data Flow Architecture

Future developers should respect the following hierarchy when writing data modifications:

```mermaid
graph TD
    UI[React Components] -->|1. Triggers Action| Store[React State Store provider]
    Store -->|2. Runs Calculations| Services[Business Services & Engines]
    Store -->|3. Syncs Cloud| Repositories[Repositories Layer]
    Repositories -->|4. SQL Execution| Supabase[Supabase DB / Storage]
    Supabase -->|5. Session Updates| Middleware[Session Proxy Middleware]
```

### Architectural Constraints
1. **No direct database queries inside React components**: All data mutations and database loads must occur inside the `StoreProvider` and calling the corresponding `Repository` singleton.
2. **Repositories accept `SupabaseClient`**: Each repository is constructed dynamically by passing a configured Supabase client instance.
3. **Optimistic UI state**: The state store performs state updates instantly using React setters and triggers the database writes asynchronously in a non-blocking callback. This ensures maximum responsiveness.

---

## 4. Session Protection Middleware
The Next.js `middleware.ts` runs on all dashboard routes. It initializes the Supabase server client, refreshes session tokens, and executes redirections:
* If the user is unauthenticated and tries to access dashboard pages, they are redirected to `/login`.
* If the user has an active session and tries to access `/login`, they are redirected to the homepage Cabin `/`.
