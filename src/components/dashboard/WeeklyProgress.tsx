import { Target } from 'lucide-react';
import { Card, Progress } from '@/components/ui';

export default function WeeklyProgress() {
  const progress = 65;

  return (
    <Card variant="primary" padding="xl" className="group">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h3 className="text-xl font-semibold text-foreground tracking-tight mb-1.5">
            Weekly Objective
          </h3>
          <p className="text-foreground-muted text-sm tracking-wide">
            Steady progress. Maintain your pace.
          </p>
        </div>
        <div className="p-3 rounded-xl bg-background border border-border-strong text-primary group-hover:-translate-y-1 transition-transform duration-500">
          <Target className="w-5 h-5" />
        </div>
      </div>

      <div className="flex justify-between text-sm font-medium tracking-wide mb-3">
        <span className="text-foreground-secondary">{progress}% Completed</span>
        <span className="text-foreground-muted">100%</span>
      </div>

      <Progress value={progress} variant="gold" size="md" />
    </Card>
  );
}
