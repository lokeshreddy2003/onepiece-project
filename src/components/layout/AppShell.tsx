'use client';
import { useState, useEffect } from 'react';
import AppBackground from '@/components/background/AppBackground';
import IntroAnimation from '@/components/intro/IntroAnimation';
import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';
import Toast from '@/components/ui/Toast';

const SESSION_KEY = 'lrpg_intro_shown';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [introVisible, setIntroVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const shown = sessionStorage.getItem(SESSION_KEY);
    if (!shown) {
      setIntroVisible(true);
    } else {
      setReady(true);
    }
  }, []);

  const handleIntroDone = () => {
    sessionStorage.setItem(SESSION_KEY, '1');
    setIntroVisible(false);
    setReady(true);
  };

  return (
    <>
      {introVisible && <IntroAnimation onDone={handleIntroDone} />}
      <AppBackground />
      <div className={`flex min-h-screen relative z-10 transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}>
        <Sidebar />
        <main className="flex-1 flex flex-col h-screen overflow-y-auto pb-16 md:pb-0">
          {children}
        </main>
        <MobileNav />
      </div>
      {/* Global Toast — rendered outside main layout so it's always on top */}
      <Toast />
    </>
  );
}
