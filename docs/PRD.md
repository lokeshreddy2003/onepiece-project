# Product Requirements Document (PRD) — Project One: Life RPG

## 1. Product Vision
**Project One: Life RPG** is a gamified productivity web application inspired by the lore and aesthetics of *One Piece*. The application is designed to turn daily task management, long-term personal goals, and streak tracking into a high-seas adventure, motivating the user (the Captain) to level up their skills (Haki), navigate the Grand Line (Islands), defeat personal obstacles (Weekly Bosses), and establish their legendary crew.

---

## 2. Core Functional Requirements

### 2.1 The Captain's Cabin (Dashboard)
* **Visual HUD**: Displays player Level, active Bounty (Bounty increases with XP gains), active title, active ship, and current location.
* **Daily Briefing**: A popup briefing overlay presented on first daily login to greet the captain, review weather forecasts (based on daily completion rate), recap recent chronicle logs, and recommend vision-aligned tasks.
* **Haki HUD**: Progress sliders tracking three Haki tracks: *Observation* (linked to planning/learning), *Armament* (linked to physical/work), and *Conqueror* (linked to willpower/habits).

### 2.2 Life Vision Engine
* **Goal Categorization**: All goals belong to one overarching **Life Vision** (e.g. *Physical Mastery*, *Financial Freedom*, *Intellectual Superiority*).
* **Progress Aggregation**: Overall vision progress is calculated dynamically as the average progress of its child goals.
* **Prioritization**: Visions are ranked by priority. The briefing engine recommends goals belonging to the highest-priority visions.

### 2.3 Missions & Goals Ledger
* **Goal Hierarchy**:
  * **Life Vision**: Strategic aspiration.
  * **Goal**: Intermediate project (e.g. "Run a Half Marathon").
  * **Milestone**: Step-by-step target within a goal. Milestones can be flagged as "Boss Battles".
  * **Mission (Task)**: Tactical tasks (Daily, Weekly, Monthly, or One-Off) linked to milestones.
* **Habit Chains (Discipline)**:
  * Daily tasks sync to habits. Completing a daily task maintains its streak.
  * Staking streaks grants **XP multipliers** (up to ×3.0 at a 30-day chain).
  * Breaking a streak consumes a **Will of D. Shield** (granted by completing all active dailies in a single day).

### 2.4 Grand Line Journey (Timeline)
* **Island Progress**: The timeline consists of islands mapped sequentially. Reaching an island requires specific levels, total XP thresholds, or Haki masteries.
* **Boss Fights**: Unlocking the next island requires defeating its boss by progressing associated milestone tasks.

### 2.5 Treasury Collections
* **Devil Fruits**: Legendary fruits unlocked through specific Haki milestones.
* **Legendary Weapons**: High-tier weapons unlocked by conquering sagas and island bosses.
* **Achievements**: Badges unlocked by completing system-level milestones (e.g. "First Mission", "30-Day Streak").

---

## 3. Cloud Integration & Security
* **Authentication**: Email & Password sign-up and sign-in.
* **Route Security**: Next.js middleware guards application access, redirecting unauthenticated traffic to the Login portal.
* **Cloud Sync**: All local storage state has been replaced by live synchronization with a Supabase database.
* **Onboarding**: Signing up automatically provisions user records, default configurations, starter Haki attributes, and unlocks the starting island (Foosha Village).
* **Data Migration**: First-time login automatically detects legacy `localStorage` keys, imports them safely into Supabase, and clears the local cache only after a verified successful transaction.
