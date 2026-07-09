import { Feather } from 'lucide-react';
import { Card, Button } from '@/components/ui';

export default function JournalPreview() {
  return (
    <Card variant="primary" padding="xl" className="flex-1 flex flex-col group">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Feather className="w-4 h-4 text-primary opacity-80 group-hover:rotate-12 transition-transform duration-500" />
          <h3 className="text-sm font-semibold tracking-widest text-foreground uppercase">
            Captain&apos;s Log
          </h3>
        </div>
        <span className="text-[10px] font-semibold text-foreground-muted tracking-widest uppercase border border-border-strong px-3 py-1 rounded-full">
          Today
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 mb-8">
        <p className="text-foreground-secondary text-base leading-relaxed italic">
          &ldquo;The winds are favorable today. I managed to clear the morning tasks efficiently, but there&apos;s a storm brewing on the horizon with the new project deadline. I need to make sure the crew is ready.&rdquo;
        </p>
      </div>

      {/* CTA */}
      <Button variant="ghost" size="lg" className="w-full border border-border hover:border-border-strong">
        Write Entry
      </Button>
    </Card>
  );
}
