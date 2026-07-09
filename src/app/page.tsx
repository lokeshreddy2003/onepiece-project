'use client';
import { useState, useEffect } from 'react';
import { useStore } from "@/lib/store";
import Header from "@/components/layout/Header";
import WantedPoster from "@/components/dashboard/WantedPoster";
import CaptainStats from "@/components/dashboard/CaptainStats";
import TodaysMission from "@/components/dashboard/TodaysMission";
import HakiProgress from "@/components/dashboard/HakiProgress";
import QuickProgress from "@/components/dashboard/QuickProgress";
import WeeklyBoss from "@/components/dashboard/WeeklyBoss";
import ActiveGoalsDashboard from "@/components/dashboard/ActiveGoalsDashboard";
import DailyBriefingOverlay from "@/components/dashboard/DailyBriefingOverlay";
import HabitChains from "@/components/dashboard/HabitChains";
import VisionDashboard from "@/components/dashboard/VisionDashboard";

export default function Home() {
  const { player } = useStore();
  const [showBriefing, setShowBriefing] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const enabled = player.settings?.dailyBriefingEnabled !== false;
    const alreadyShown = player.settings?.lastBriefingShownDate === today;
    if (enabled && !alreadyShown) {
      setShowBriefing(true);
    }
  }, [player.settings]);

  return (
    <div className="flex-1 flex flex-col min-h-full bg-transparent relative overflow-x-clip page-enter">
      {/* Daily Briefing Header */}
      <Header />

      <div className="px-4 sm:px-6 md:px-8 pb-16 flex-1 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col gap-6 md:gap-8">

          {/* ─── TOP ROW: Wanted Poster (35%) & Captain Statistics (65%) ─── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-stretch">
            <div className="lg:col-span-4 flex items-center justify-center">
              <WantedPoster />
            </div>
            <div className="lg:col-span-8">
              <CaptainStats />
            </div>
          </div>

          {/* ─── SECOND ROW: Today's Missions (left, 50% width) & Haki + Quick Progress stacked (right, 50% width) ─── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 items-start">
            {/* Left Column: Today's Missions */}
            <div className="flex flex-col">
              <TodaysMission />
            </div>
            {/* Right Column: Haki Mastery & Quick Progress stacked */}
            <div className="flex flex-col gap-6 md:gap-8">
              <HakiProgress />
              <QuickProgress />
            </div>
          </div>

          {/* ─── THIRD ROW: Active Goals + Life Vision (Full Width) ─── */}
          <div className="w-full">
            <ActiveGoalsDashboard />
          </div>

          {/* ─── FOURTH ROW: Life Vision Dashboard (Full Width) ─── */}
          <div className="w-full">
            <VisionDashboard />
          </div>

          {/* ─── FOURTH ROW: Weekly Boss (Full Width) ─── */}
          <div className="w-full">
            <WeeklyBoss />
          </div>

          {/* ─── FIFTH ROW: Habit Chains (Full Width) ─── */}
          <div className="w-full">
            <HabitChains />
          </div>

        </div>
      </div>

      {/* Full-Screen Daily Briefing Overlay on startup */}
      {showBriefing && (
        <DailyBriefingOverlay onClose={() => setShowBriefing(false)} />
      )}
    </div>
  );
}
