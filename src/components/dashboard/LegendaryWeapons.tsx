import { Lock, ShieldAlert } from 'lucide-react';
import { Card } from '@/components/ui';
import { LEGENDARY_WEAPONS } from '@/lib/data';
import type { LegendaryWeapon } from '@/types';

const rarityColors: Record<LegendaryWeapon['rarity'], string> = {
  Common: 'text-foreground-muted border-border',
  Rare: 'text-progress border-progress/20 bg-progress/5',
  Epic: 'text-level border-level/20 bg-level/5',
  Legendary: 'text-primary border-primary/20 bg-primary/5',
  Supreme: 'text-danger border-danger/20 bg-danger/5',
};

export default function LegendaryWeapons() {
  return (
    <Card variant="primary" padding="lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground tracking-tight">Legendary Weapons</h2>
          <p className="text-foreground-muted text-[10px] tracking-widest uppercase mt-0.5">Collectibles</p>
        </div>
        <span className="text-foreground-muted text-xs font-mono">0 / {LEGENDARY_WEAPONS.length} Unlocked</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {LEGENDARY_WEAPONS.map((weapon) => {
          const rarityStyle = rarityColors[weapon.rarity];
          return (
            <div
              key={weapon.name}
              className={`relative flex flex-col justify-between p-4 rounded-2xl border transition-all duration-500 hover:-translate-y-1 bg-background-secondary border-border hover:border-border-strong group`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <span className={`text-[8px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full border ${rarityStyle}`}>
                    {weapon.rarity}
                  </span>
                  <p className="text-[10px] text-foreground-muted mt-2 font-mono">{weapon.type}</p>
                </div>
                <div className="p-1.5 rounded-lg bg-background border border-border-strong text-foreground-muted group-hover:text-primary transition-colors duration-300">
                  <Lock className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Card Body */}
              <div>
                <h4 className="font-bold text-sm tracking-wide text-foreground/80 mb-2 truncate">
                  {weapon.name}
                </h4>
                <div className="flex items-start gap-1.5 text-[9px] text-foreground-muted leading-relaxed">
                  <ShieldAlert className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                  <span>{weapon.unlockCondition}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
