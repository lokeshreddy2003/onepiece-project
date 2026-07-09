'use client';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import AppBackground from '@/components/background/AppBackground';
import IntroAnimation from '@/components/intro/IntroAnimation';
import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';
import Toast from '@/components/ui/Toast';

const SESSION_KEY = 'lrpg_intro_shown';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [introVisible, setIntroVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const shown = sessionStorage.getItem(SESSION_KEY);
    if (!shown) {
      setIntroVisible(true);
    } else {
      setReady(true);
    }

    // Register PWA Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => console.log('[PWA] Service Worker registered scope:', reg.scope))
        .catch((err) => console.error('[PWA] Service Worker registration failed:', err));
    }
  }, []);

  const handleIntroDone = () => {
    sessionStorage.setItem(SESSION_KEY, '1');
    setIntroVisible(false);
    setReady(true);
  };

  const isLoginPage = pathname === '/login';

  return (
    <>
      {introVisible && <IntroAnimation onDone={handleIntroDone} />}
      <AppBackground />
      <div className={`flex min-h-screen relative z-10 transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}>
        {!isLoginPage && <Sidebar />}
        <main className="flex-1 flex flex-col h-screen overflow-y-auto pb-16 md:pb-0">
          {children}
        </main>
        {!isLoginPage && <MobileNav />}
      </div>
      {/* Global Toast — rendered outside main layout so it's always on top */}
      <Toast />
    </>
  );
}
