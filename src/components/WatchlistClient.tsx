'use client';

import { useState } from 'react';
import { Check, Copy, Link2, Share2 } from '@keyline-icons/react';
import type { Movie } from '@/lib/types';
import { PosterCard } from './PosterCard';
import { useSiteHost } from '@/lib/use-site-host';

export function WatchlistClient({ username, name, movies }: { username: string; name: string; movies: Movie[] }) {
  const host = useSiteHost();
  const [copied, setCopied] = useState(false);
  const url = typeof window === 'undefined' ? `/l/${username}` : `${window.location.origin}/l/${username}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  };

  const share = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: `${name}'s watchlist`, text: `${movies.length} films on the list. No quiz needed.`, url });
      } catch { /* cancelled */ }
    } else {
      await copy();
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-32 md:px-10 md:pt-44">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="label">Shared list</p>
          <h1 className="mt-4 font-display text-[58px] leading-[0.9] tracking-[-0.045em] md:text-[96px]">
            {`${name}’s `}<span className="text-grey-500">watchlist.</span>
          </h1>
          <p className="body-copy mt-6 max-w-lg">
            {`${movies.length} films waiting to be watched. These are free adds — no quiz required until they move to Watched.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={share} className="pill pill-primary px-6 py-4" data-cursor="Share"><Share2 size={16} /> Share list</button>
          <button type="button" onClick={copy} className="pill px-6 py-4" data-cursor="Copy">
            {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-pill border border-border px-5 py-3 text-[13px] text-grey-300">
        <Link2 size={15} strokeWidth={1.5} />
        <span className="font-mono text-[11px]">{host}/l/{username}</span>
      </div>

      {movies.length === 0 ? (
        <div className="flex flex-col items-center py-28 text-center">
          <p className="font-display text-4xl italic">Empty for now.</p>
          <p className="mt-3 max-w-sm text-sm text-grey-500">Nothing on this watchlist yet. That is allowed — bookmarks cost nothing.</p>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 md:gap-x-5">
          {movies.map((movie, index) => <PosterCard key={movie.id} movie={movie} index={index} />)}
        </div>
      )}
    </div>
  );
}
