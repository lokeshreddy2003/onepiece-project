'use client';
import { Eye, Shield, Crown } from 'lucide-react';
import { Card, Progress } from '@/components/ui';
import { useStore } from '@/lib/store';
import type { HakiType } from '@/types';
import type { LucideIcon } from 'lucide-react';

const hakiConfig: Record<HakiType, {
  icon: LucideIcon;
  color: string;
  progressVariant: 'cyan' | 'gold' | 'purple';
}> = {
  Observation: {
    icon: Eye,
    color: 'text-progress',
    progressVariant: 'cyan',
  },
  Armament: {
    icon: Shield,
    color: 'text-primary',
    progressVariant: 'gold',
  },
  Conqueror: {
    icon: Crown,
    color: 'text-level',
    progressVariant: 'purple',
  },
};

export default function HakiProgress({ className }: { className?: string }) {
  const { haki } = useStore();

  return (
    <Card 
      variant="primary" 
      padding="lg" 
      className={`flex flex-col justify-between hover:-translate-y-1 hover:shadow-premium transition-all duration-500 border border-white/[0.02] h-full ${className || ''}`}
    >
      <div>
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
          <div>
            <h3 className="text-sm font-bold text-foreground tracking-tight">Haki Mastery</h3>
            <p className="text-foreground-muted text-[9px] tracking-widest uppercase mt-0.5">3 Disciplines</p>
          </div>
        </div>

        <div className="space-y-4">
          {haki.map((skill) => {
            const cfg = hakiConfig[skill.name];
            const Icon = cfg.icon;
            const xpPercent = Math.round((skill.currentXP / skill.nextLevelXP) * 100);

            return (
              <div key={skill.name} className="group/item space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl border border-border-strong ${cfg.color} bg-background group-hover/item:scale-110 transition-transform duration-300`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-foreground font-bold text-xs tracking-wide">{skill.name} Haki</p>
                      <p className="text-foreground-muted text-[9px] tracking-wide mt-0.5 line-clamp-1">{skill.description}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold font-mono text-primary/80 bg-primary/5 border border-primary/10 px-2 py-0.5 rounded-md">
                    LVL {skill.level}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] font-bold tracking-widest uppercase text-foreground-muted">
                    <span>XP</span>
                    <span>{skill.currentXP} / {skill.nextLevelXP}</span>
                  </div>
                  <Progress value={xpPercent} variant={cfg.progressVariant} size="xs" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
