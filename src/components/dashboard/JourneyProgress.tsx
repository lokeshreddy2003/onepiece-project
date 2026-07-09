import { MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { Card, Progress } from '@/components/ui';
import { useStore } from '@/lib/store';
import type { Island } from '@/types';

export default function JourneyProgress() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { islands } = useStore();
  
  const totalIslands = islands.length;
  const completedIslands = islands.filter(i => i.completed).length;
  const overallPercent = Math.round((completedIslands / totalIslands) * 100);
  const currentIsland = islands.find(i => i.isCurrent);
  
  const currentIdx = currentIsland ? islands.indexOf(currentIsland) : 0;
  const prevIsland = currentIdx > 0 ? islands[currentIdx - 1] : null;
  const nextIsland = currentIdx < totalIslands - 1 ? islands[currentIdx + 1] : null;

  const scroll = (direction: 'left' | 'right') => {
    if (containerRef.current) {
      const scrollAmount = 240;
      containerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <Card variant="primary" padding="lg" className="group relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-background border border-border-strong text-progress group-hover:scale-105 transition-transform duration-500">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground tracking-tight">Island Journey</h2>
            <p className="text-foreground-muted text-[10px] tracking-widest uppercase mt-0.5">Grand Line Timeline</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-foreground-muted text-xs font-mono shrink-0">
            {completedIslands}/{totalIslands} Stops
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => scroll('left')}
              className="p-1.5 rounded-lg bg-background border border-border hover:border-border-strong text-foreground-muted hover:text-foreground transition-all"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-1.5 rounded-lg bg-background border border-border hover:border-border-strong text-foreground-muted hover:text-foreground transition-all"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Overview indicators */}
      <div className="grid grid-cols-3 gap-3 mb-6 bg-background/50 border border-border rounded-2xl p-4">
        <div>
          <p className="text-[9px] font-semibold tracking-widest uppercase text-foreground-muted mb-0.5">Previous Stop</p>
          <p className="text-foreground text-xs font-medium truncate">
            {prevIsland ? prevIsland.name : 'None (East Blue)'}
          </p>
        </div>
        <div className="border-x border-border px-3">
          <p className="text-[9px] font-semibold tracking-widest uppercase text-primary mb-0.5">Current Island</p>
          <p className="text-foreground text-xs font-bold truncate">
            {currentIsland ? currentIsland.name : 'Unknown'}
          </p>
        </div>
        <div className="pl-3">
          <p className="text-[9px] font-semibold tracking-widest uppercase text-foreground-muted mb-0.5">Next Island</p>
          <p className="text-foreground text-xs font-medium truncate">
            {nextStopIsland(nextIsland)}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-[10px] font-semibold tracking-widest uppercase text-foreground-muted mb-1.5">
          <span>Route Completion</span>
          <span>{overallPercent}%</span>
        </div>
        <Progress value={overallPercent} variant="cyan" size="xs" />
      </div>

      {/* Horizontal timeline container */}
      <div className="relative border border-border bg-background/30 rounded-2xl p-6 overflow-hidden">
        {/* Connection Line */}
        <div className="absolute left-12 right-12 h-0.5 bg-border top-1/2 -translate-y-[28px] z-0" />
        
        <div
          ref={containerRef}
          className="flex items-center gap-12 overflow-x-auto scrollbar-none z-10 relative pr-6 pr-[200px]"
        >
          {islands.map((island, index) => {
            const isCompleted = island.unlocked && !island.isCurrent;
            const isCurrent = island.isCurrent;
            const isLocked = !island.unlocked && !island.isCurrent;

            return (
              <div key={island.name} className="flex flex-col items-center shrink-0 w-24 relative select-none">
                {/* Connector segment inside stop if needed */}
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-500 mb-3 ${
                    isCompleted
                      ? 'bg-success border-success text-success-foreground'
                      : isCurrent
                      ? 'bg-primary border-primary scale-125 shadow-[0_0_16px_rgba(201,168,76,0.5)] animate-pulse'
                      : 'bg-background border-border-strong'
                  }`}
                >
                  {isCurrent && <div className="w-1.5 h-1.5 bg-background rounded-full" />}
                </div>

                <span className={`text-[10px] font-bold tracking-wider text-center max-w-[96px] leading-snug truncate ${
                  isCurrent ? 'text-primary' : isCompleted ? 'text-foreground' : 'text-foreground-muted opacity-40'
                }`}>
                  {index + 1}. {island.name}
                </span>
                
                <span className="text-[8px] font-mono tracking-widest uppercase mt-1 text-foreground-muted opacity-50">
                  {isCurrent ? 'CURRENT' : isCompleted ? 'PASSED' : 'LOCKED'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

function nextStopIsland(nextIsland: Island | null) {
  return nextIsland ? nextIsland.name : 'Wano & Beyond';
}
