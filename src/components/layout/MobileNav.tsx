'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scroll, TrendingUp, Package, BookOpen, Settings } from 'lucide-react';

const navItems = [
  { name: 'Home',       href: '/',           icon: Scroll     },
  { name: 'Journey',    href: '/journey',    icon: TrendingUp },
  { name: 'Collection', href: '/collection', icon: Package    },
  { name: 'Logbook',    href: '/logbook',    icon: BookOpen   },
  { name: 'Settings',   href: '/settings',   icon: Settings   },
];

export default function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background-secondary/95 backdrop-blur-md border-t border-border flex items-center justify-around px-2 py-2">
      {navItems.map(item => {
        const Icon = item.icon;
        const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all duration-300 ${
              active ? 'text-primary' : 'text-foreground-muted'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[9px] font-bold tracking-widest uppercase">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
