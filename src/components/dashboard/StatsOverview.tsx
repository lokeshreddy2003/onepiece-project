import { Heart, Book, Shield, Coins, LucideIcon } from 'lucide-react';
import { Card, Progress } from '@/components/ui';

interface StatCardProps {
  name: string;
  value: number;
  icon: LucideIcon;
  iconClass: string;
  progressVariant: 'coral' | 'cyan' | 'muted' | 'emerald' | 'purple';
}

function StatCard({ name, value, icon: Icon, iconClass, progressVariant }: StatCardProps) {
  return (
    <Card variant="primary" padding="lg" className="hover:-translate-y-1 hover:shadow-premium">
      <div className="flex justify-between items-start mb-8">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-background border border-border-strong ${iconClass}`}>
            <Icon className="w-4 h-4" />
          </div>
          <span className="font-medium tracking-wide text-foreground-secondary text-sm">{name}</span>
        </div>
        <span className="text-xs font-semibold text-foreground-muted tracking-widest">
          L{Math.floor(value / 10)}
        </span>
      </div>
      <Progress value={value} variant={progressVariant} size="xs" showLabel />
    </Card>
  );
}

export default function StatsOverview() {
  const stats: StatCardProps[] = [
    { name: 'Health', value: 85, icon: Heart, iconClass: 'text-health', progressVariant: 'coral' },
    { name: 'Knowledge', value: 60, icon: Book, iconClass: 'text-progress', progressVariant: 'cyan' },
    { name: 'Discipline', value: 92, icon: Shield, iconClass: 'text-success', progressVariant: 'emerald' },
    { name: 'Wealth', value: 45, icon: Coins, iconClass: 'text-primary', progressVariant: 'muted' },
  ];

  return (
    <div className="grid grid-cols-2 gap-6">
      {stats.map(stat => <StatCard key={stat.name} {...stat} />)}
    </div>
  );
}
