import { Award } from 'lucide-react';
import { Card, Progress } from '@/components/ui';
import { INITIAL_ACHIEVEMENTS } from '@/lib/data';
import type { Achievement } from '@/types';

interface AchievementItemProps {
  achievement: Achievement;
}

function AchievementItem({ achievement }: AchievementItemProps) {
  return (
    <div
      className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 ${
        achievement.unlocked
          ? 'bg-background-secondary border-primary/20 shadow-soft'
          : 'bg-background-secondary/50 border-border opacity-60'
      }`}
    >
      {/* Badge / Icon */}
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl border shrink-0 ${
        achievement.unlocked ? 'border-primary/30 bg-primary/5' : 'border-border bg-background'
      }`}>
        {achievement.badge}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="font-bold text-sm tracking-wide text-foreground truncate">
            {achievement.title}
          </span>
          <span className={`text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full ${
            achievement.unlocked ? 'text-primary bg-primary/10' : 'text-foreground-muted bg-background border border-border'
          }`}>
            {achievement.unlocked ? 'Unlocked' : 'Locked'}
          </span>
        </div>
        <p className="text-foreground-muted text-xs mb-2 leading-relaxed truncate">
          {achievement.description}
        </p>
        <Progress value={achievement.progress} variant={achievement.unlocked ? 'gold' : 'muted'} size="xs" />
      </div>
    </div>
  );
}

export default function Achievements() {
  const unlockedCount = INITIAL_ACHIEVEMENTS.filter(a => a.unlocked).length;

  return (
    <Card variant="primary" padding="lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-background border border-border-strong text-primary">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground tracking-tight">Achievements</h2>
            <p className="text-foreground-muted text-[10px] tracking-widest uppercase mt-0.5">Legendary Feats</p>
          </div>
        </div>
        <span className="text-foreground-muted text-xs font-mono">
          {unlockedCount} / {INITIAL_ACHIEVEMENTS.length} Unlocked
        </span>
      </div>

      <div className="space-y-3">
        {INITIAL_ACHIEVEMENTS.map((ach) => (
          <AchievementItem key={ach.id} achievement={ach} />
        ))}
      </div>
    </Card>
  );
}
