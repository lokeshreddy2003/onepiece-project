'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scroll, TrendingUp, Package, BookOpen, Sliders } from 'lucide-react';

const navItems = [
  { name: "Captain's Log", href: '/',           icon: Scroll       },
  { name: 'Journey',       href: '/journey',    icon: TrendingUp   },
  { name: 'Collection',    href: '/collection', icon: Package      },
  { name: 'Logbook',       href: '/logbook',    icon: BookOpen     },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-56 bg-background-secondary border-r border-border min-h-screen flex-col shrink-0 relative z-10">
      {/* Logo */}
      <div className="px-5 pt-7 pb-6 flex items-center gap-3 border-b border-border">
        <div className="w-8 h-8 flex items-center justify-center shrink-0">
          <img src="/logo.png" alt="Straw Hat Pirates logo" className="w-8 h-8 object-contain" />
        </div>
        <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-foreground">
          One Piece
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-0.5">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group ${
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.025]'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 transition-all duration-300 ${active ? '' : 'group-hover:-translate-y-0.5'}`} />
              <span className="text-[11px] font-semibold tracking-[0.12em] uppercase">{item.name}</span>
              {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-5 border-t border-border pt-4">
        <Link
          href="/settings"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group ${
            pathname === '/settings' ? 'bg-primary/10 text-primary' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.025]'
          }`}
        >
          <Sliders className="w-4 h-4 shrink-0 transition-transform duration-500" />
          <span className="text-[11px] font-semibold tracking-[0.12em] uppercase">Command Room</span>
        </Link>
      </div>
    </aside>
  );
}
