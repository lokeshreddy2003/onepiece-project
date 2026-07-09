'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Card, Button } from '@/components/ui';
import { Anchor, ShieldAlert, KeyRound, Mail, Sparkles, Compass } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setErrorMsg(null);
    setLoading(true);

    const supabase = createClient();

    try {
      if (activeTab === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });
        if (error) throw error;
        // Successful login, middleware handles redirect or we push homepage
        router.refresh();
        router.push('/');
      } else {
        if (!name.trim()) {
          setErrorMsg('Please enter a captain name.');
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            data: {
              name: name.trim(),
            },
          },
        });
        if (error) throw error;
        setErrorMsg('Verification link sent! Please check your email inbox to verify your account.');
        setLoading(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during authentication.');
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 min-h-screen relative overflow-x-hidden">
      {/* Wanted Poster layout */}
      <div 
        className="w-full max-w-md bg-card border border-border-gold/30 rounded-3xl p-6 relative shadow-[0_24px_80px_rgba(212,175,55,0.1)] my-8"
        style={{ animation: 'scaleIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' }}
      >
        {/* Glow */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        {/* Wanted Poster Header style */}
        <div className="flex flex-col items-center gap-2 mb-8 border-b border-border pb-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-1">
            <Compass className="w-6 h-6 text-primary animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-foreground tracking-[0.15em] uppercase font-mono">
            WANTED
          </h2>
          <p className="text-[10px] text-foreground-muted tracking-widest uppercase font-bold">
            Dead or Alive · Grand Line Voyage
          </p>
        </div>

        {/* Tabs switcher */}
        <div className="flex border border-border-strong rounded-2xl p-1 bg-background-secondary/50 mb-6">
          <button
            onClick={() => { setActiveTab('login'); setErrorMsg(null); }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all select-none
              ${activeTab === 'login' 
                ? 'bg-primary text-background shadow-[0_0_8px_rgba(212,175,55,0.3)]' 
                : 'text-foreground-muted hover:text-foreground'
              }
            `}
          >
            Sign In
          </button>
          <button
            onClick={() => { setActiveTab('signup'); setErrorMsg(null); }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all select-none
              ${activeTab === 'signup' 
                ? 'bg-primary text-background shadow-[0_0_8px_rgba(212,175,55,0.3)]' 
                : 'text-foreground-muted hover:text-foreground'
              }
            `}
          >
            Create Crew
          </button>
        </div>

        {/* Alert message */}
        {errorMsg && (
          <div className={`p-4 border rounded-2xl flex items-start gap-3 mb-6
            ${errorMsg.includes('sent')
              ? 'bg-success/5 border-success/20 text-success'
              : 'bg-danger/5 border-danger/20 text-danger'
            }
          `}>
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed">{errorMsg}</p>
          </div>
        )}

        {/* Auth form */}
        <form onSubmit={handleAuth} className="space-y-4">
          {activeTab === 'signup' && (
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold tracking-widest uppercase text-foreground-muted">
                Captain Name
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Monkey D. Luffy"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-background border border-border-strong rounded-xl pl-11 pr-4 py-3 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary/40 transition-all placeholder:text-foreground-muted"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold tracking-widest uppercase text-foreground-muted">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <input
                type="email"
                required
                placeholder="pirate@grandline.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-background border border-border-strong rounded-xl pl-11 pr-4 py-3 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary/40 transition-all placeholder:text-foreground-muted"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold tracking-widest uppercase text-foreground-muted">
              Secret Passphrase
            </label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-background border border-border-strong rounded-xl pl-11 pr-4 py-3 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary/40 transition-all placeholder:text-foreground-muted"
              />
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full py-3.5 flex items-center justify-center gap-2 select-none"
              disabled={loading}
            >
              <Anchor className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading 
                ? 'Sailing...' 
                : activeTab === 'login' 
                  ? 'Embark on Voyage' 
                  : 'Establish Crew Ledger'
              }
            </Button>
          </div>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center text-[10px] text-foreground-muted uppercase tracking-widest leading-relaxed">
          <p>© {new Date().getFullYear()} Life RPG · One Piece Adventure</p>
          <p className="mt-1 flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-primary" /> Set your own destination.
          </p>
        </div>
      </div>
    </div>
  );
}
