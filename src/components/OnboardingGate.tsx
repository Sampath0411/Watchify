'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from '@keyline-icons/react';
import { useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase/client';

const GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama',
  'Fantasy', 'Horror', 'Mystery', 'Romance', 'Science Fiction', 'Thriller', 'War', 'Western',
];

function storageKey(userId: string) {
  return `watchify:prefs:${userId}`;
}

function readPrefs(userId: string): { genres: string[]; done: boolean } | null {
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    return raw ? (JSON.parse(raw) as { genres: string[]; done: boolean }) : null;
  } catch {
    return null;
  }
}

/** First-run prompt for brand-new accounts: which kinds of films do you love? */
export function OnboardingGate() {
  const { user, hydrated } = useStore();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!hydrated || !user) {
      setOpen(false);
      return;
    }
    let alive = true;
    const timer = window.setTimeout(() => {
      if (!alive) return;
      const prefs = readPrefs(user.id);
      if (!prefs?.done) setOpen(true);
    }, 700);
    return () => { alive = false; window.clearTimeout(timer); };
  }, [hydrated, user]);

  if (!open || !user) return null;

  const toggle = (genre: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(genre)) next.delete(genre);
      else next.add(genre);
      return next;
    });
  };

  const save = async (genres: string[]) => {
    try {
      window.localStorage.setItem(storageKey(user.id), JSON.stringify({ genres, done: true, updatedAt: new Date().toISOString() }));
    } catch { /* private browsing */ }
    if (supabase) {
      try {
        await supabase.from('profiles').update({ preferences: { genres, updatedAt: new Date().toISOString() } }).eq('id', user.id);
      } catch { /* column may not exist yet — local save still counts */ }
    }
    setOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[400] flex items-end justify-center bg-black/70 p-4 backdrop-blur-md sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Choose your movie preferences"
      onClick={() => void save([...selected])}
    >
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="glass max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-[28px] p-7 md:p-9"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="label">Welcome to Watchify</p>
        <h2 className="mt-4 font-display text-[40px] leading-[0.95] tracking-[-0.03em]">
          What do you <span className="italic">love</span> watching?
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-grey-300">
          Pick a few — we’ll tune your Browse filters around them. You can change your mind any time by clearing filters.
        </p>

        <div className="mt-7 flex flex-wrap gap-2">
          {GENRES.map((genre) => {
            const active = selected.has(genre);
            return (
              <button
                key={genre}
                type="button"
                onClick={() => toggle(genre)}
                aria-pressed={active}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-pill border px-4 py-2 text-[13px] font-medium transition-all active:scale-95 ${
                  active ? 'border-white bg-white text-black' : 'border-white/25 bg-white/[0.06] text-white hover:border-white/50'
                }`}
              >
                {active && <Check size={14} strokeWidth={2.4} />}
                {genre}
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void save([...selected])}
            disabled={selected.size === 0}
            className="pill pill-primary px-7 py-4 disabled:opacity-40"
          >
            {selected.size === 0 ? 'Pick at least one' : `Continue with ${selected.size} genre${selected.size === 1 ? '' : 's'}`}
          </button>
          <button
            type="button"
            onClick={() => void save([])}
            className="px-3 py-3 text-[13px] text-grey-500 underline decoration-grey-500/50 underline-offset-4 hover:text-text"
          >
            Skip for now
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
