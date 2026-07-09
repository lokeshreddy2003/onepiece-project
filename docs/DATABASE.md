# Database Schema & Supabase Configuration Guide — Project One: Life RPG

This document outlines the relational database schema, tables, foreign keys, row-level security (RLS) policies, database triggers, custom indexes, and storage bucket permissions.

---

## 1. Entity Relationship Model (Logical Layout)

```
 [auth.users] (Supabase Auth Core)
      │
      └── (1:1 Trigger) ──> [players] (Primary Profile)
                                │
                                ├── (1:1) ──> [player_settings] (Theme/Alerts)
                                ├── (1:N) ──> [haki_skills] (Obs/Arm/Conq Levels)
                                ├── (1:N) ──> [life_visions] (Category Buckets)
                                │                  │
                                │                  └── (1:N) ──> [goals] (Projects)
                                │                                   │
                                │                                   └── (1:N) ──> [milestones] (Targets)
                                │                                                     │
                                │                                                     └── (1:N) ──> [missions] (Tasks)
                                ├── (1:N) ──> [habits] (Streaks)
                                ├── (1:N) ──> [weekly_bosses] (Challenges)
                                ├── (1:N) ──> [log_entries] (Journal Logs)
                                ├── (1:N) ──> [chronicle_entries] (History Logs)
                                ├── (1:N) ──> [player_unlocks] (Collections) ──> [collectibles_catalog]
                                └── (1:N) ──> [player_islands] (Nav stops) ──> [islands_catalog]
```

---

## 2. Table Summary

### 2.1 Catalogs (Global templates)
* `islands_catalog`: List of Grand Line islands, requirements, boss objective templates.
* `collectibles_catalog`: List of all achievements, weapons, devil fruits, and custom rewards.

### 2.2 Core Player Profile Data
* `players`: Bounty, active title, active ship, and total XP metrics.
* `player_settings`: User theme variables, daily briefing shown flags, and toggle alerts.
* `haki_skills`: Current level and XP tracks for Observation, Armament, and Conqueror.

### 2.3 Progress Ledgers
* `life_visions`: High-level strategic visions (Physical, Career, Learning, etc.).
* `goals`: Goal targets belonging to visions, progress calculation percentages.
* `milestones`: Milestones linked to goals. Milestone entries can act as boss fights.
* `missions`: Individual tasks linked to milestones. Tracks repeat configurations (Daily, Weekly, Monthly).
* `habits`: Streak trackers linked to daily tasks, including active shields.
* `habit_snapshots`: Daily snapshot logs of habit chains.
* `weekly_bosses`: Active boss targets with XP rewards and potential unlocks.
* `player_unlocks`: Connects users to unlocked items in `collectibles_catalog`.
* `player_islands`: Connects users to unlocked locations in `islands_catalog`.

### 2.4 History Logs
* `log_entries`: Daily log entries written by the captain.
* `chronicle_entries`: Automatic chronicle event history logs (e.g. islands reached, Haki levels).

---

## 3. Speed & Performance Optimizations (Custom Indexes)
* **Active Island Stop Index**: `idx_unique_active_island` is a partial index enforcing only one active island stop per player:
  `CREATE UNIQUE INDEX idx_unique_active_island ON public.player_islands (player_id) WHERE (is_current = true);`
* **Deduplication Constraints**: Unique composite indexes prevent duplicates on Haki attributes `(player_id, name)`, vision priorities `(player_id, priority)`, islands `(player_id, island_id)`, and unlocks `(player_id, collectible_id)`.
* **Resets Lookup**: `idx_missions_reset_check` speeds up date-sorted checks for daily task repeaters.

---

## 4. Row-Level Security (RLS) & Policies
All tables have RLS enabled. Policies restrict queries strictly:
* **Global Catalogs**: Public read access is granted to all authenticated users (`select_collectibles_catalog`, `select_islands_catalog`). Writing/updating is disabled for standard users.
* **User Tables**: Read, write, and delete permissions are locked strictly to the authenticated owner:
  `auth.uid() = player_id` (or `auth.uid() = id` for the player profile).

---

## 5. Automated Onboarding Triggers
The trigger `on_auth_user_created` runs automatically on the database whenever a user signs up via Supabase Auth:
1. Inserts a profile row into `public.players` using the signup name metadata.
2. Registers standard settings into `public.player_settings`.
3. Seeds the three core Haki skills (Observation, Armament, Conqueror) into `public.haki_skills`.
4. Unlocks the starting island (Foosha Village) and sets it as current in `public.player_islands`.

---

## 6. Profile Storage Buckets
* **Bucket**: `profile_photos` (public storage).
* **Security policies**:
  * Public read-only access to all files.
  * Insert, update, and delete actions are locked to the user's owner folder:
    `(storage.foldername(name))[1] = auth.uid()::text`
