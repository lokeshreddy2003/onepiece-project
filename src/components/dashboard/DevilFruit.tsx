import { Lock, Sparkles, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui';
import { DEVIL_FRUITS } from '@/lib/data';

export default function DevilFruit() {
  return (
    <Card variant="primary" padding="lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground tracking-tight">Devil Fruits</h2>
          <p className="text-foreground-muted text-[10px] tracking-widest uppercase mt-0.5">Legendary Powers</p>
        </div>
        <span className="text-foreground-muted text-xs font-mono">0 / {DEVIL_FRUITS.length} Unlocked</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {DEVIL_FRUITS.map((fruit) => {
          return (
            <div
              key={fruit.name}
              className="relative flex flex-col justify-between p-4 rounded-2xl border transition-all duration-500 hover:-translate-y-1 bg-background-secondary border-border hover:border-border-strong group"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <span className="text-[8px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full border text-level border-level/20 bg-level/5">
                    Class Locked
                  </span>
                  <p className="text-[10px] text-foreground-muted mt-2 font-mono truncate max-w-[140px]">
                    {fruit.japaneseName}
                  </p>
                </div>
                <div className="p-1.5 rounded-lg bg-background border border-border-strong text-foreground-muted group-hover:text-primary transition-colors duration-300">
                  <Lock className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Card Body */}
              <div>
                <h4 className="font-bold text-sm tracking-wide text-foreground/80 mb-1 truncate">
                  {fruit.name}
                </h4>
                <p className="text-[11px] text-foreground-muted leading-relaxed mb-3 line-clamp-2">
                  {fruit.description}
                </p>
                <div className="flex items-start gap-1.5 text-[9px] text-foreground-muted leading-relaxed">
                  <Sparkles className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                  <span>{fruit.unlockCondition}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
