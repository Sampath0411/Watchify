'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Mail } from '@keyline-icons/react';
import { supabase, hasSupabase } from '@/lib/supabase/client';

function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false" className="shrink-0">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const searchParams = useSearchParams();
  const urlError = searchParams.get('error');
  const requestedNext = searchParams.get('next');
  const next = requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//') ? requestedNext : '/me';

  const redirectTo = typeof window === 'undefined'
    ? ''
    : `${window.location.origin}/auth/callback${next !== '/me' ? `?next=${encodeURIComponent(next)}` : ''}`;

  const google = async () => {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) setError(error.message);
    setBusy(false);
  };

  const magic = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase || !email) return;
    setBusy(true);
    setError('');
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setError('That email address does not look right. Try a real inbox.');
      setBusy(false);
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({ email: clean, options: { emailRedirectTo: redirectTo } });
    if (error) {
      setError(error.code === 'email_address_invalid'
        ? 'That domain cannot receive mail. Use a real inbox (example.com is a reserved test domain).'
        : error.message);
    } else setSent(true);
    setBusy(false);
  };

  return (
    <div className="w-full max-w-md">
      {!hasSupabase && (
        <p className="mb-6 rounded-md border border-border px-4 py-3 text-[13px] text-grey-300">
          Sign-in is not configured on this deployment, so lists cannot be saved here.
        </p>
      )}
      <button type="button" onClick={google} disabled={busy || !hasSupabase} className="pill pill-primary w-full justify-center py-4 text-[15px] disabled:opacity-50" data-cursor="Google">
        <GoogleIcon /> Continue with Google
      </button>

      <div className="my-7 flex items-center gap-4">
        <span className="h-px flex-1 bg-border" />
        <span className="label">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      {sent ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-border bg-ink p-6">
          <p className="font-display text-3xl leading-tight tracking-[-0.03em]">Check your inbox.</p>
          <p className="mt-3 text-sm text-grey-300">{`We sent a sign-in link to ${email}. Open it on this device and your lists will be waiting.`}</p>
          <button type="button" onClick={() => setSent(false)} className="mt-5 text-[13px] text-grey-500 underline underline-offset-4">Use a different email</button>
        </motion.div>
      ) : (
        <form onSubmit={magic} className="flex flex-col gap-3">
          <label className="label" htmlFor="email">Email address</label>
          <div className="flex items-center gap-3 rounded-pill border border-border bg-surface px-5 py-4 focus-within:border-white/60">
            <Mail size={17} strokeWidth={1.5} className="text-grey-500" />
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="w-full bg-transparent text-[15px] outline-none placeholder:text-grey-500"
            />
          </div>
          <button type="submit" disabled={busy || !hasSupabase} className="pill mt-2 w-full justify-center py-4 disabled:opacity-50" data-cursor="Send link">
            Send magic link <ArrowRight size={16} />
          </button>
        </form>
      )}

      {(error || urlError) && (
        <div className="mt-4 rounded-md border border-red/40 px-4 py-3 text-[13px] leading-relaxed text-red">
          {error || urlError}
          {urlError && <p className="mt-2 text-grey-300">Open the sign-in link in the same browser you used to request it, and make sure your Supabase redirect URLs include this site.</p>}
        </div>
      )}
      <p className="mt-8 text-[12px] leading-relaxed text-grey-500">
        No password to remember. Your lists, quizzes and wrapped card move with you once you are signed in.
      </p>
    </div>
  );
}
