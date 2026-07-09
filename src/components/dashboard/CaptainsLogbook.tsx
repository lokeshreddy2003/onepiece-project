import { Feather } from 'lucide-react';
import { Card, Button } from '@/components/ui';

export default function CaptainsLogbook() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <Card variant="primary" padding="lg" className="group flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <Feather className="w-4 h-4 text-primary opacity-80 group-hover:rotate-12 transition-transform duration-500" />
          <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-foreground">
            Captain&apos;s Logbook
          </h3>
        </div>
        <span className="text-[10px] font-semibold text-foreground-muted tracking-widest border border-border-strong px-2.5 py-1 rounded-full">
          {dateStr}
        </span>
      </div>

      {/* Reflection text */}
      <div className="flex-1 mb-5">
        <p className="text-foreground-secondary text-sm leading-relaxed italic">
          &ldquo;The winds are favorable today. I cleared the morning block efficiently — the deep work session on architecture went better than expected. There&apos;s still resistance around the finance log. I need to confront that before the week ends.&rdquo;
        </p>
      </div>

      <div className="h-px bg-border mb-5" />

      {/* Prompt */}
      <p className="text-foreground-muted text-[10px] tracking-widest uppercase mb-3">
        Today&apos;s Reflection
      </p>
      <p className="text-foreground-muted text-xs italic mb-5">
        What was your biggest win today?
      </p>

      <Button variant="ghost" size="md" className="w-full border border-border-strong hover:border-primary/30">
        Write Entry
      </Button>
    </Card>
  );
}
