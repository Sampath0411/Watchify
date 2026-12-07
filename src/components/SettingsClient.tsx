'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CircleUser, Lock, Moon, RotateCcw, Sun, Timer } from '@keyline-icons/react';
import { Avatar } from './Avatar';
import { AVATAR_PRESETS, isDefaultAvatar } from '@/lib/avatar-presets';
import { useStore } from '@/lib/store';
import { useSiteHost } from '@/lib/use-site-host';
import { TransitionLink } from './Transition';

function Toggle({ checked, onChange, label, description, Icon }: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description: string;
  Icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-5 rounded-lg border border-border bg-ink p-5 text-left transition-colors hover:border-white/40"
      data-cursor="Toggle"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-border"><Icon size={18} strokeWidth={1.5} /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-text">{label}</span>
        <span className="mt-1 block text-[13px] text-grey-500">{description}</span>
      </span>
      <span className={`relative h-7 w-12 shrink-0 rounded-pill transition-colors ${checked ? 'bg-white' : 'bg-white/15'}`}>
        <motion.span
          className={`absolute top-1 h-5 w-5 rounded-pill ${checked ? 'bg-black' : 'bg-white'}`}
          animate={{ left: checked ? 24 : 4 }}
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        />
      </span>
    </button>
  );
}

export function SettingsClient() {
  const { profile, updateProfile, reset, attempts, challenges, user, signOut, syncError, hydrated } = useStore();
  const host = useSiteHost();
  const [saved, setSaved] = useState(false);

  const flash = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  };

  const timerMode = profile.timerDisabled ? 'off' : profile.extendedTimer ? 'extended' : 'normal';

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 md:px-10 md:pt-44" aria-busy="true">
        <span className="sr-only">Loading settings…</span>
        <div className="h-20 w-56 rounded-md bg-surface-2" aria-hidden="true" />
        <div className="mt-10 h-64 w-full rounded-lg bg-surface-2" aria-hidden="true" />
        <div className="mt-6 h-40 w-full rounded-lg bg-surface-2" aria-hidden="true" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 md:px-10 md:pt-44">
        <p className="label">Settings</p>
        <h1 className="mt-4 font-display text-[64px] leading-[0.9] tracking-[-0.045em] md:text-[100px]">Make it yours<span className="text-grey-500">.</span></h1>
        <div className="glass mt-12 rounded-lg p-8 md:p-10">
          <p className="font-display text-3xl leading-tight">Settings live behind your account.</p>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-grey-300">
            Sign in to set your name and username, save films to your watchlist, and take proof quizzes. Nothing is saved on this device without an account.
          </p>
          <TransitionLink href="/login?next=%2Fsettings" className="pill pill-primary mt-7 px-7 py-4" data-cursor="Sign in">Sign in to continue</TransitionLink>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 md:px-10 md:pt-44">
      <p className="label">Settings</p>
      <h1 className="mt-4 font-display text-[64px] leading-[0.9] tracking-[-0.045em] md:text-[100px]">Make it yours<span className="text-grey-500">.</span></h1>
      <p className="body-copy mt-6 max-w-xl">Your profile, lists and quiz settings sync to your account.</p>

      <section className="mt-14 glass rounded-lg p-6 md:p-9">
        <p className="label">Profile</p>
        <div className="mt-7 flex flex-wrap items-center gap-6">
          <Avatar name={profile.name} avatar={profile.avatar} className="h-20 w-20 border border-border text-3xl" />
          <div>
            <p className="label">Default photo</p>
            <div className="mt-3 flex items-center gap-3">
              {AVATAR_PRESETS.map((preset) => {
                const active = profile.avatar === preset.id || (!isDefaultAvatar(profile.avatar) && preset.id === 'default-1');
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => { updateProfile({ avatar: preset.id }); flash(); }}
                    aria-label={`Use the ${preset.label} default photo`}
                    aria-pressed={active}
                    className={`rounded-full transition-transform hover:scale-105 active:scale-95 ${active ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : 'opacity-80 hover:opacity-100'}`}
                  >
                    <Avatar name={profile.name} avatar={preset.id} className="h-12 w-12 text-lg" />
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[12px] text-grey-500">No uploads — pick one of the four defaults. Your initial stays yours.</p>
          </div>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-2">
          <Field label="Name" value={profile.name} onChange={(value) => updateProfile({ name: value })} />
          <Field label="Username" value={profile.username} prefix="/w/" onChange={(value) => updateProfile({ username: value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase() })} />
        </div>
        {syncError && <p className="mt-4 text-[13px] text-red">{syncError}</p>}
        <p className="mt-3 font-mono text-[11px] text-grey-500">
          Your links: {host}/w/{profile.username || 'your-name'} and {host}/l/{profile.username || 'your-name'}
        </p>
        <p className={`mt-2 font-mono text-[11px] ${syncError ? 'text-red' : 'text-grey-500'}`}>
          {syncError ?? 'Changes save automatically.'}
        </p>
        <div className="mt-5">
          <label className="label" htmlFor="bio">Bio</label>
          <div className="mt-2 rounded-md border border-border bg-surface px-5 py-4 focus-within:border-white/60">
            <textarea
              id="bio"
              rows={2}
              maxLength={80}
              value={profile.bio}
              onChange={(event) => updateProfile({ bio: event.target.value })}
              className="w-full resize-none bg-transparent text-[15px] text-text outline-none placeholder:text-grey-500"
              placeholder="Say something short."
            />
            <p className="mt-1 text-right font-mono text-[10px] text-grey-500">{profile.bio.length}/80</p>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <p className="label">Privacy & access</p>
        <div className="mt-5 flex flex-col gap-3">
          <Toggle
            checked={profile.isPrivate}
            onChange={(value) => updateProfile({ isPrivate: value })}
            label="Private lists"
            description="Hide your lists from visitors. Your wrapped link can stay public."
            Icon={Lock}
          />
          <Toggle
            checked={profile.theme === 'dark'}
            onChange={(value) => updateProfile({ theme: value ? 'dark' : 'light' })}
            label="Dark mode"
            description="Black and white either way. This just flips which one is the background."
            Icon={profile.theme === 'dark' ? Moon : Sun}
          />
        </div>
      </section>

      <section className="mt-12">
        <p className="label">Quiz timer</p>
        <p className="mt-2 text-[13px] text-grey-500">Twenty seconds is the default. Change it if you need to.</p>
        <div className="mt-5 inline-flex rounded-pill border border-border p-1.5">
          {[
            { id: 'normal', label: '20 seconds', apply: () => updateProfile({ timerDisabled: false, extendedTimer: false }) },
            { id: 'extended', label: '40 seconds', apply: () => updateProfile({ timerDisabled: false, extendedTimer: true }) },
            { id: 'off', label: 'No timer', apply: () => updateProfile({ timerDisabled: true, extendedTimer: false }) },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => { option.apply(); flash(); }}
              className={`relative flex min-h-[44px] items-center gap-2 rounded-pill px-5 py-3 text-[13px] ${timerMode === option.id ? 'text-black' : 'text-grey-300 hover:text-text'}`}
            >
              {timerMode === option.id && <motion.span layoutId="timer-mode" className="absolute inset-0 -z-10 rounded-pill bg-white" />}
              <Timer size={14} /> {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-12 glass rounded-lg p-6 md:p-9">
        <p className="label">Account</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="pill cursor-default"><CircleUser size={15} /> {`${user.email ?? 'signed in'} · @${profile.username}`}</span>
          <span className="label">{`${attempts.length} attempts · ${challenges.length} challenges`}</span>
          <button type="button" onClick={() => void signOut()} className="pill" data-cursor="Sign out">Sign out</button>
        </div>
        <button
          type="button"
          onClick={() => { reset(); flash(); }}
          className="pill mt-6"
          data-cursor="Reset"
        >
          <RotateCcw size={15} /> Clear my lists
        </button>
        <p className="mt-3 text-[12px] text-grey-500">
          Removes every film from your account. Your profile, name and settings stay.
        </p>
      </section>

      {saved && (
        <motion.div
          className="fixed bottom-28 left-1/2 z-[300] flex -translate-x-1/2 items-center gap-2 rounded-pill bg-white px-6 py-3 text-sm font-medium text-black shadow-xl md:bottom-10"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <Check size={16} /> Saved
        </motion.div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, prefix }: { label: string; value: string; onChange: (value: string) => void; prefix?: string }) {
  return (
    <div>
      <label className="label" htmlFor={label}>{label}</label>
      <div className="mt-2 flex items-center rounded-md border border-border bg-surface px-5 py-4 focus-within:border-white/60">
        {prefix && <span className="font-mono text-[13px] text-grey-500">{prefix}</span>}
        <input
          id={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full bg-transparent text-[15px] text-text outline-none"
        />
      </div>
    </div>
  );
}
