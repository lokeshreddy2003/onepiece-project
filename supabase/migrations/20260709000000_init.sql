-- ─── EXTENSIONS AND FUNCTIONS ────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Generic trigger function to auto-update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ─── 1. GLOBAL CATALOG TABLES ────────────────────────────────────────────────

-- Static Catalog of Canonical One Piece Islands
CREATE TABLE public.islands_catalog (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    arc_summary TEXT NOT NULL,
    xp_requirement INTEGER NOT NULL CHECK (xp_requirement >= 0),
    level_requirement INTEGER NOT NULL CHECK (level_requirement >= 0),
    obs_haki_requirement INTEGER NOT NULL DEFAULT 1,
    arm_haki_requirement INTEGER NOT NULL DEFAULT 1,
    conq_haki_requirement INTEGER NOT NULL DEFAULT 1,
    reward_type VARCHAR(50) NOT NULL,
    reward_name VARCHAR(255) NOT NULL,
    default_reward_icon VARCHAR(50) NOT NULL,
    boss_name VARCHAR(255) NOT NULL,
    boss_description TEXT NOT NULL,
    boss_objective TEXT NOT NULL,
    boss_target_value INTEGER NOT NULL CHECK (boss_target_value >= 1),
    boss_reward_xp INTEGER NOT NULL CHECK (boss_reward_xp >= 0),
    boss_difficulty VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Static Catalog of Items and Collectibles (Weapons, Fruits, Achievements, Titles)
CREATE TABLE public.collectibles_catalog (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    japanese_name VARCHAR(255),
    type VARCHAR(50) NOT NULL CHECK (type IN ('Devil Fruit', 'Weapon', 'Achievement', 'Title')),
    category VARCHAR(100),
    description TEXT NOT NULL,
    unlock_condition TEXT NOT NULL,
    default_icon VARCHAR(50) NOT NULL,
    rarity VARCHAR(50),
    lore TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ─── 2. USER PROFILE & STATE TABLES ──────────────────────────────────────────

-- User Profile schema (linked 1:1 to Supabase auth.users)
CREATE TABLE public.players (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    active_title VARCHAR(255) DEFAULT 'Rookie',
    crew_name VARCHAR(255) DEFAULT 'Straw Hat Crew',
    level INTEGER DEFAULT 1 CHECK (level >= 1),
    total_xp INTEGER DEFAULT 0 CHECK (total_xp >= 0),
    next_level_xp INTEGER DEFAULT 1000 CHECK (next_level_xp >= 100),
    cumulative_xp INTEGER DEFAULT 0 CHECK (cumulative_xp >= 0),
    bounty BIGINT DEFAULT 0 CHECK (bounty >= 0),
    current_island_id UUID REFERENCES public.islands_catalog(id) ON DELETE SET NULL,
    streak INTEGER DEFAULT 0 CHECK (streak >= 0),
    next_goal VARCHAR(255) DEFAULT 'Reach the Grand Line',
    crew_rank VARCHAR(100) DEFAULT 'Rookie',
    active_ship VARCHAR(255) DEFAULT 'Going Merry',
    profile_photo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Client settings configurations
CREATE TABLE public.player_settings (
    player_id UUID PRIMARY KEY REFERENCES public.players(id) ON DELETE CASCADE,
    theme_mode VARCHAR(50) DEFAULT 'dark',
    email_alerts BOOLEAN DEFAULT TRUE,
    push_alerts BOOLEAN DEFAULT FALSE,
    daily_briefing_enabled BOOLEAN DEFAULT TRUE,
    last_briefing_shown_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Haki Mastery Skills
CREATE TABLE public.haki_skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(50) NOT NULL CHECK (name IN ('Observation', 'Armament', 'Conqueror')),
    level INTEGER DEFAULT 1 NOT NULL CHECK (level >= 1),
    current_xp INTEGER DEFAULT 0 NOT NULL CHECK (current_xp >= 0),
    next_level_xp INTEGER DEFAULT 1000 NOT NULL CHECK (next_level_xp >= 100),
    description TEXT,
    current_title VARCHAR(100),
    next_title VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE (player_id, name)
);

-- ─── 3. GOALS AND TIMELINES ──────────────────────────────────────────────────

-- User Life Visions
CREATE TABLE public.life_visions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL CHECK (category IN ('Health', 'Career', 'Learning', 'Business', 'Finance', 'Relationships', 'Creativity', 'Travel', 'Custom')),
    priority INTEGER NOT NULL CHECK (priority >= 1),
    status VARCHAR(50) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Archived', 'Completed')),
    color VARCHAR(50) DEFAULT '#D4AF37',
    icon VARCHAR(50) DEFAULT '🌟',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    archived_at TIMESTAMP WITH TIME ZONE,
    deleted_at TIMESTAMP WITH TIME ZONE,
    UNIQUE (player_id, priority) DEFERRABLE INITIALLY DEFERRED
);

-- Goal definitions
CREATE TABLE public.goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    vision_id UUID REFERENCES public.life_visions(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) DEFAULT 'Discipline' NOT NULL,
    status VARCHAR(50) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Completed', 'On Hold')),
    start_date DATE DEFAULT CURRENT_DATE NOT NULL,
    target_date DATE NOT NULL,
    progress_percent INTEGER DEFAULT 0 NOT NULL CHECK (progress_percent BETWEEN 0 AND 100),
    current_milestone_id UUID, -- Reference added later to avoid circular tables
    reward_name VARCHAR(255),
    icon VARCHAR(50) DEFAULT '🎯',
    color VARCHAR(50) DEFAULT '#D4AF37',
    related_haki VARCHAR(50) NOT NULL CHECK (related_haki IN ('Observation', 'Armament', 'Conqueror')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Milestone splits of Goals
CREATE TABLE public.milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    goal_id UUID REFERENCES public.goals(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    completion_rate INTEGER DEFAULT 0 NOT NULL CHECK (completion_rate BETWEEN 0 AND 100),
    reward_name VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Completed')),
    is_boss_battle BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Add foreign key reference from goals back to milestones
ALTER TABLE public.goals 
ADD CONSTRAINT fk_goals_current_milestone 
FOREIGN KEY (current_milestone_id) REFERENCES public.milestones(id) ON DELETE SET NULL;

-- ─── 4. ACTIONS & TRACKING ───────────────────────────────────────────────────

-- Actionable Tasks (Missions)
CREATE TABLE public.missions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    milestone_id UUID REFERENCES public.milestones(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    xp INTEGER NOT NULL CHECK (xp >= 0),
    difficulty VARCHAR(50) NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard', 'Boss')),
    estimated_time VARCHAR(100),
    haki VARCHAR(50) NOT NULL CHECK (haki IN ('Observation', 'Armament', 'Conqueror')),
    category VARCHAR(100) NOT NULL,
    repeat VARCHAR(50) DEFAULT 'None' NOT NULL CHECK (repeat IN ('None', 'Daily', 'Weekly', 'Monthly')),
    completed BOOLEAN DEFAULT FALSE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Habits (linked 1:1 with specific missions)
CREATE TABLE public.habits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    mission_id UUID REFERENCES public.missions(id) ON DELETE CASCADE NOT NULL UNIQUE,
    chain_length INTEGER DEFAULT 0 NOT NULL CHECK (chain_length >= 0),
    personal_best INTEGER DEFAULT 0 NOT NULL CHECK (personal_best >= 0),
    last_completed_date DATE,
    shield_active BOOLEAN DEFAULT FALSE NOT NULL,
    shield_used_date DATE,
    total_completions INTEGER DEFAULT 0 NOT NULL CHECK (total_completions >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Habit History Log
CREATE TABLE public.habit_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    habit_id UUID REFERENCES public.habits(id) ON DELETE CASCADE NOT NULL,
    date DATE DEFAULT CURRENT_DATE NOT NULL,
    chain_length_at_date INTEGER NOT NULL CHECK (chain_length_at_date >= 0),
    completed_on_day BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE (habit_id, date)
);

-- Weekly Boss Challenges
CREATE TABLE public.weekly_bosses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    target_value INTEGER NOT NULL CHECK (target_value >= 1),
    current_progress INTEGER DEFAULT 0 NOT NULL CHECK (current_progress >= 0),
    completed BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ─── 5. USER PROGRESS & LEDGER TABLES ────────────────────────────────────────

-- User Collections unlocks
CREATE TABLE public.player_unlocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    collectible_id UUID REFERENCES public.collectibles_catalog(id) ON DELETE RESTRICT NOT NULL,
    obtained_date DATE DEFAULT CURRENT_DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE (player_id, collectible_id)
);

-- User progress mapping on Grand Line islands catalog
CREATE TABLE public.player_islands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    island_id UUID REFERENCES public.islands_catalog(id) ON DELETE RESTRICT NOT NULL,
    unlocked BOOLEAN DEFAULT FALSE NOT NULL,
    is_current BOOLEAN DEFAULT FALSE NOT NULL,
    completed BOOLEAN DEFAULT FALSE NOT NULL,
    unlock_date DATE,
    completion_date DATE,
    boss_current_progress INTEGER DEFAULT 0 NOT NULL CHECK (boss_current_progress >= 0),
    boss_completed BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE (player_id, island_id)
);

-- Create partial index to ensure only 1 active island per user
CREATE UNIQUE INDEX idx_unique_active_island ON public.player_islands (player_id) 
WHERE is_current = TRUE;

-- ─── 6. LOGS AND EVENTS ──────────────────────────────────────────────────────

-- Logbook entries
CREATE TABLE public.log_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    date DATE DEFAULT CURRENT_DATE NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('daily', 'weekly', 'monthly', 'note')),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Chronicle entries
CREATE TABLE public.chronicle_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
    event_timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ─── UPDATED_AT TRIGGER REGISTRATIONS ────────────────────────────────────────

CREATE TRIGGER trigger_update_players BEFORE UPDATE ON public.players FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_player_settings BEFORE UPDATE ON public.player_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_haki_skills BEFORE UPDATE ON public.haki_skills FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_life_visions BEFORE UPDATE ON public.life_visions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_goals BEFORE UPDATE ON public.goals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_milestones BEFORE UPDATE ON public.milestones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_missions BEFORE UPDATE ON public.missions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_habits BEFORE UPDATE ON public.habits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_weekly_bosses BEFORE UPDATE ON public.weekly_bosses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_player_islands BEFORE UPDATE ON public.player_islands FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_update_log_entries BEFORE UPDATE ON public.log_entries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ─── INDEXES ─────────────────────────────────────────────────────────────────

CREATE INDEX idx_haki_skills_player ON public.haki_skills (player_id);
CREATE INDEX idx_life_visions_player ON public.life_visions (player_id);
CREATE INDEX idx_goals_player ON public.goals (player_id);
CREATE INDEX idx_goals_vision ON public.goals (vision_id);
CREATE INDEX idx_milestones_goal ON public.milestones (goal_id);
CREATE INDEX idx_missions_player ON public.missions (player_id);
CREATE INDEX idx_missions_milestone ON public.missions (milestone_id);
CREATE INDEX idx_player_unlocks_player ON public.player_unlocks (player_id);
CREATE INDEX idx_player_islands_player ON public.player_islands (player_id);
CREATE INDEX idx_log_entries_lookup ON public.log_entries (player_id, date DESC);
CREATE INDEX idx_chronicle_entries_lookup ON public.chronicle_entries (player_id, event_timestamp DESC);

-- Reset checks index for repeatable missions
CREATE INDEX idx_missions_reset_check ON public.missions (player_id, repeat, completed) 
WHERE completed = TRUE;

-- ─── SUPABASE ONBOARDING AUTOMATION ──────────────────────────────────────────

-- Trigger to auto-create player profile, settings, and base Haki skills on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    foosha_island_id UUID;
BEGIN
    -- Find Foosha Village ID if it has been seeded
    SELECT id INTO foosha_island_id FROM public.islands_catalog WHERE name = 'Foosha Village' LIMIT 1;

    INSERT INTO public.players (id, name, active_title, crew_name, level, total_xp, next_level_xp, cumulative_xp, bounty, streak, crew_rank, active_ship, current_island_id)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', 'MONKEY D. LUFFY'),
        'Rookie',
        'Straw Hat Crew',
        1,
        0,
        1000,
        0,
        0,
        0,
        'Super Rookie',
        'Going Merry',
        foosha_island_id
    );

    INSERT INTO public.player_settings (player_id, theme_mode, email_alerts, push_alerts, daily_briefing_enabled)
    VALUES (
        NEW.id,
        'dark',
        TRUE,
        FALSE,
        TRUE
    );

    INSERT INTO public.haki_skills (player_id, name, level, current_xp, next_level_xp, description, current_title, next_title)
    VALUES 
        (NEW.id, 'Observation', 1, 0, 1000, 'Observation Haki', 'Awakened', 'Scout'),
        (NEW.id, 'Armament', 1, 0, 1000, 'Armament Haki', 'Iron Skin', 'Steel Fist'),
        (NEW.id, 'Conqueror', 1, 0, 1000, 'Conqueror Haki', 'Awakened Will', 'Dominating Presence');

    -- Auto-unlock the starting island mapping for the new player
    IF foosha_island_id IS NOT NULL THEN
        INSERT INTO public.player_islands (player_id, island_id, unlocked, is_current, completed, unlock_date)
        VALUES (NEW.id, foosha_island_id, TRUE, TRUE, FALSE, CURRENT_DATE);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── ROW LEVEL SECURITY (RLS) ────────────────────────────────────────────────

ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.haki_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.life_visions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_bosses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_islands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.log_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chronicle_entries ENABLE ROW LEVEL SECURITY;

-- Static Catalog RLS (read-only for all users)
ALTER TABLE public.islands_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collectibles_catalog ENABLE ROW LEVEL SECURITY;

CREATE POLICY select_islands_catalog ON public.islands_catalog FOR SELECT USING (TRUE);
CREATE POLICY select_collectibles_catalog ON public.collectibles_catalog FOR SELECT USING (TRUE);

-- User Tables RLS Policies (read/write only for owner auth.uid())
CREATE POLICY player_owner ON public.players FOR ALL USING (auth.uid() = id);
CREATE POLICY settings_owner ON public.player_settings FOR ALL USING (auth.uid() = player_id);
CREATE POLICY haki_owner ON public.haki_skills FOR ALL USING (auth.uid() = player_id);
CREATE POLICY visions_owner ON public.life_visions FOR ALL USING (auth.uid() = player_id);
CREATE POLICY goals_owner ON public.goals FOR ALL USING (auth.uid() = player_id);
CREATE POLICY milestones_owner ON public.milestones FOR ALL USING (
    EXISTS (SELECT 1 FROM public.goals WHERE goals.id = goal_id AND goals.player_id = auth.uid())
);
CREATE POLICY missions_owner ON public.missions FOR ALL USING (auth.uid() = player_id);
CREATE POLICY habits_owner ON public.habits FOR ALL USING (auth.uid() = player_id);
CREATE POLICY snapshots_owner ON public.habit_snapshots FOR ALL USING (auth.uid() = player_id);
CREATE POLICY bosses_owner ON public.weekly_bosses FOR ALL USING (auth.uid() = player_id);
CREATE POLICY unlocks_owner ON public.player_unlocks FOR ALL USING (auth.uid() = player_id);
CREATE POLICY player_islands_owner ON public.player_islands FOR ALL USING (auth.uid() = player_id);
CREATE POLICY logs_owner ON public.log_entries FOR ALL USING (auth.uid() = player_id);
CREATE POLICY chronicle_owner ON public.chronicle_entries FOR ALL USING (auth.uid() = player_id);

-- ─── STORAGE BUCKETS AND STORAGE RLS ─────────────────────────────────────────

-- Insert profile_photos storage bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('profile_photos', 'profile_photos', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for profile_photos bucket
CREATE POLICY "Allow public read access to photos"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'profile_photos');

CREATE POLICY "Allow authenticated upload of own profile photo"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'profile_photos' 
        AND auth.role() = 'authenticated' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Allow owner update of own profile photo"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'profile_photos' 
        AND auth.role() = 'authenticated' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Allow owner deletion of own profile photo"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'profile_photos' 
        AND auth.role() = 'authenticated' 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- ─── SEED DATA ───────────────────────────────────────────────────────────────

-- Seed default catalog islands
INSERT INTO public.islands_catalog (name, description, arc_summary, xp_requirement, level_requirement, obs_haki_requirement, arm_haki_requirement, conq_haki_requirement, reward_type, reward_name, default_reward_icon, boss_name, boss_description, boss_objective, boss_target_value, boss_reward_xp, boss_difficulty)
VALUES
    ('Foosha Village', 'Home of Monkey D. Luffy. Where the journey starts.', 'Luffy eats Gomu Gomu no Mi and makes a promise to Shanks.', 0, 1, 1, 1, 1, 'Title', 'Rookie Pirate', '⛵', 'Local Mountain Bandit', 'Defeat Higuma to save the village', 'Complete 1 task', 1, 100, 'Easy'),
    ('Alvida Hideout', 'Hideout of Iron Club Alvida. Luffy meets Coby here.', 'Luffy defeats Alvida and frees Coby.', 1500, 2, 1, 1, 1, 'Weapon', 'Iron Club', '🏏', 'Iron Club Alvida', 'Defeat Alvida to set Coby free', 'Complete 3 tasks', 3, 200, 'Easy'),
    ('Shells Town', 'First Marine base visited. Roronoa Zoro joined the crew here.', 'Defeat Captain Morgan to liberate the town and recruit Zoro.', 3500, 4, 1, 2, 1, 'Weapon', 'Sandai Kitetsu', '⚔️', 'Axe-Hand Morgan', 'Shatter Captain Morgan''s absolute control', 'Complete 5 tasks', 5, 400, 'Medium'),
    ('Orange Town', 'Buggy the Clown attacks this small town. Nami joins the crew.', 'Defeat Buggy and save the citizens.', 6000, 7, 2, 2, 1, 'Title', 'Clown Slayer', '🤡', 'Buggy the Clown', 'Defeat Buggy and recover the Grand Line map', 'Complete 5 tasks', 5, 500, 'Medium'),
    ('Syrup Village', 'Home of Usopp and Captain Kuro. Going Merry joins the fleet.', 'Defeat Captain Kuro and Kuroneko crew to save Kaya.', 9000, 10, 3, 2, 1, 'Title', 'Syrup Savior', '🏡', 'Captain Kuro', 'Defeat Kuro to save Kaya''s estate', 'Complete 8 tasks', 8, 800, 'Hard')
ON CONFLICT (name) DO NOTHING;

-- Seed default catalog items
INSERT INTO public.collectibles_catalog (name, japanese_name, type, category, description, unlock_condition, default_icon, rarity, lore)
VALUES
    ('Gomu Gomu no Mi', 'ゴムゴムの実', 'Devil Fruit', 'Paramecia', 'Allows body to stretch like rubber. Later known as Hito Hito no Mi, Model: Nika.', 'Reach Level 15', '🍇', 'Epic', 'Eaten by Luffy.'),
    ('Mera Mera no Mi', 'メラメラの実', 'Devil Fruit', 'Logia', 'Allows user to create and control fire.', 'Complete a 7-day daily task streak', '🔥', 'Epic', 'Eaten by Ace, later Sabo.'),
    ('Gura Gura no Mi', 'グラグラの実', 'Devil Fruit', 'Paramecia', 'Allows user to create shockwaves and earthquakes.', 'Reach Level 50', '🌊', 'Legendary', 'Owned by Whitebeard, later Blackbeard.'),
    ('Wado Ichimonji', '和道一文字', 'Weapon', 'Meito', 'Zoro''s signature sword, inherited from Kuina.', 'Reach Level 5 in Armament Haki', '⚔️', 'Epic', 'One of the 21 Great Grade swords.'),
    ('Shusui', '秋水', 'Weapon', 'Meito', 'Black blade owned by Ryuma, given to Zoro.', 'Earn a Bounty of 50,000,000', '🗡️', 'Epic', 'National treasure of Wano.'),
    ('Yoru', '夜', 'Weapon', 'Meito', 'Mihawk''s massive black sword.', 'Reach Level 30 in Armament Haki', '🦅', 'Supreme', 'One of the 12 Supreme Grade swords.'),
    ('First Voyage', NULL, 'Achievement', 'Journey', 'Complete your very first mission.', 'Complete 1 task', '⛵', 'Common', NULL),
    ('Grand Line Entrance', NULL, 'Achievement', 'Journey', 'Unlock 3 islands.', 'Reach 3 islands', '🌀', 'Rare', NULL),
    ('Haki Apprentice', NULL, 'Achievement', 'Haki', 'Reach Level 5 in any Haki skill.', 'Reach Haki Level 5', '⚡', 'Common', NULL)
ON CONFLICT (name) DO NOTHING;
