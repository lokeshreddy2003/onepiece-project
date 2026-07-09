-- Fix weekly_bosses table columns to match the React WeeklyBoss frontend model
ALTER TABLE public.weekly_bosses 
DROP COLUMN IF EXISTS target_value,
DROP COLUMN IF EXISTS current_progress,
DROP COLUMN IF EXISTS completed,
ADD COLUMN IF NOT EXISTS completion_rate INTEGER DEFAULT 50 NOT NULL,
ADD COLUMN IF NOT EXISTS reward_xp INTEGER DEFAULT 100 NOT NULL,
ADD COLUMN IF NOT EXISTS potential_unlock VARCHAR(255) DEFAULT 'Legendary Fragment',
ADD COLUMN IF NOT EXISTS deadline VARCHAR(255);
