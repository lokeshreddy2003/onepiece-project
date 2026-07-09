import { getTodayQuote } from '@/lib/data';

export default function Header() {
  const quote = getTodayQuote();
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="px-10 pt-10 pb-6">
      <p className="text-foreground-muted text-xs font-semibold tracking-[0.2em] uppercase mb-3">
        {dateStr}
      </p>
      <h1 className="text-4xl font-bold text-foreground tracking-tight mb-3">
        Good Morning, Captain
      </h1>
      <p className="text-foreground-muted text-sm italic max-w-lg leading-relaxed">
        &ldquo;{quote}&rdquo;
      </p>
    </header>
  );
}

