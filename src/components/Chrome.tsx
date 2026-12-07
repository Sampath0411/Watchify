'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Compass, Home, List, Moon, Search, Sun, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '@/lib/store';
import { TransitionLink } from './Transition';

export function Nav() {
  const pathname = usePathname();
  const { profile, updateProfile, user } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Signed-out visitors have no card or lists yet — send them to sign in, never to /w/sam.
  const meHref = user ? `/w/${profile.username}` : '/login';
  const listsHref = user ? '/me' : '/login';
  const navLinks = [
    { href: '/browse', label: 'Browse' },
    { href: listsHref, label: 'My lists' },
    { href: '/about', label: 'About' },
    { href: '/settings', label: 'Settings' },
  ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[200] flex justify-center px-4 pt-4 md:pt-6">
      <motion.nav
        className="pointer-events-auto flex items-center gap-1 rounded-pill border border-border bg-black/70 px-2 py-2 backdrop-blur-xl md:gap-2 md:px-3"
        animate={{ paddingTop: scrolled && !expanded ? 5 : 8, paddingBottom: scrolled && !expanded ? 5 : 8 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        <TransitionLink href="/" className="mr-1 flex items-center gap-2 rounded-pill px-3 py-2 transition-colors hover:bg-white/10" data-cursor="Home">
          <span className="font-display text-[22px] font-normal tracking-[-0.04em] text-white">watchify<span className="text-grey-500">.</span></span>
        </TransitionLink>
        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <TransitionLink
                key={link.label}
                href={link.href}
                data-cursor="Go"
                className={`relative rounded-pill px-4 py-2 text-[13px] font-medium transition-colors ${active ? 'text-black' : 'text-grey-300 hover:text-white'}`}
              >
                {active && <motion.span layoutId="nav-active" className="absolute inset-0 -z-10 rounded-pill bg-white" />}
                {link.label}
              </TransitionLink>
            );
          })}
        </div>
        <TransitionLink href={meHref} data-cursor="Wrapped" className="hidden rounded-pill px-4 py-2 text-[13px] font-medium text-grey-300 transition-colors hover:text-white md:block">
          Wrapped
        </TransitionLink>
        <span className="mx-1 hidden h-5 w-px bg-white/15 md:block" />
        <button
          type="button"
          aria-label="Change theme"
          onClick={() => updateProfile({ theme: profile.theme === 'dark' ? 'light' : 'dark' })}
          className="flex h-9 w-9 items-center justify-center rounded-pill text-grey-300 transition-colors hover:bg-white/10 hover:text-white"
          data-cursor="Theme"
        >
          {profile.theme === 'dark' ? <Sun size={17} strokeWidth={1.5} /> : <Moon size={17} strokeWidth={1.5} />}
        </button>
        {user ? (
          <TransitionLink href={meHref} data-cursor="Profile" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-pill border border-white/25 bg-white text-[13px] font-semibold text-black">{profile.avatar || profile.name[0]}</span>
          </TransitionLink>
        ) : (
          <TransitionLink href="/login" data-cursor="Sign in" className="rounded-pill bg-white px-4 py-2 text-[13px] font-medium text-black">Sign in</TransitionLink>
        )}
      </motion.nav>
    </header>
  );
}

export function MobileTabs() {
  const pathname = usePathname();
  const { profile, user } = useStore();
  const meHref = user ? `/w/${profile.username}` : '/login';
  const listsHref = user ? '/me' : '/login';
  const tabs = [
    { href: '/', label: 'Home', Icon: Home },
    { href: '/browse', label: 'Browse', Icon: Compass },
    { href: listsHref, label: 'Lists', Icon: List },
    { href: meHref, label: 'Me', Icon: User },
  ];

  return (
    <nav className="show-mobile-only fixed inset-x-0 bottom-0 z-[200] flex justify-center px-4" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
      <div className="flex w-full max-w-[420px] items-center justify-around rounded-pill border border-white/10 bg-black/85 px-2 py-2 backdrop-blur-xl">
        {tabs.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <TransitionLink key={label} href={href} className={`flex min-w-[64px] flex-col items-center gap-1 rounded-pill py-2 text-[10px] font-mono uppercase tracking-wide ${active ? 'text-white' : 'text-grey-500'}`}>
              <Icon size={19} strokeWidth={1.5} />
              {label}
            </TransitionLink>
          );
        })}
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border pb-28 pt-14 md:pb-12">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-10 px-5 md:flex-row md:items-end md:justify-between md:px-10">
        <div>
          <p className="font-display text-[44px] leading-none tracking-[-0.04em] md:text-[64px]">watchify<span className="text-grey-500">.</span></p>
          <p className="mt-4 max-w-xs text-sm text-grey-500">Your list. No lies. Seen it? Prove it.</p>
        </div>
        <div className="flex flex-col gap-5 md:items-end">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-grey-300">
            <TransitionLink href="/browse">Browse</TransitionLink>
            <TransitionLink href="/about">About</TransitionLink>
            <TransitionLink href="/settings">Settings</TransitionLink>
          </div>
          <p className="max-w-md text-[11px] leading-relaxed text-grey-500">
            This product uses the TMDB API but is not endorsed or certified by TMDB. Movie posters and data courtesy of The Movie Database. IMDb ratings from IMDb’s non-commercial dataset.
          </p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-grey-500">
            {`build ${process.env.NEXT_PUBLIC_BUILD_SHA ?? 'local'}`}
          </p>
        </div>
      </div>
    </footer>
  );
}

export function SearchGlyph() {
  return <Search size={16} strokeWidth={1.5} />;
}
