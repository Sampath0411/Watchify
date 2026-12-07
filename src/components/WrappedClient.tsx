'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Link2, Share2, ShieldCheck, Sparkles, X } from '@keyline-icons/react';
import type { Movie, WrappedData } from '@/lib/types';
import { PosterImage } from './PosterImage';
import { WrappedCard } from './WrappedCard';
import { ShareSheet } from './ShareSheet';
import { TransitionLink } from './Transition';
import { useStore } from '@/lib/store';
import { useSiteHost } from '@/lib/use-site-host';

export function WrappedClient({
  data,
  movies,
  isOwner,
}: {
  data: WrappedData;
  movies: Movie[];
  isOwner: boolean;
}) {
  const { challenges, profile } = useStore();
  const host = useSiteHost();
  const [selected, setSelected] = useState<Movie | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const shareUrl = typeof window === 'undefined' ? `/w/${data.username}` : `${window.location.origin}/w/${data.username}`;

  const downloadCard = async () => {
    setDownloading(true);
    try {
      const response = await fetch(`/w/${data.username}/image`);
      if (!response.ok) throw new Error('Image unavailable');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `watchify-${data.username}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      window.open(`/w/${data.username}/image`, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloading(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-32 md:px-10 md:pt-44">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-20">
        <div className="mx-auto w-full max-w-[min(380px,100%)] shrink-0 lg:sticky lg:top-32 lg:mx-0 lg:w-[400px]">
          <WrappedCard data={data} />
          <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-grey-500">
            Download · 1080 × 1920 · story format
          </p>
        </div>

        <div className="min-w-0 flex-1 pt-4">
          <p className="label">{isOwner ? 'Your year in film' : `${data.name}'s year in film`}</p>
          <h1 className="mt-4 font-display text-[58px] leading-[0.9] tracking-[-0.045em] md:text-[96px]">
            {isOwner ? 'Look at you.' : 'Think you know?'}
          </h1>
          <p className="body-copy mt-7 max-w-lg">
            {`${data.verifiedCount} films earned their place on this list. Every one survived a quiz. Tap a poster and try to catch ${isOwner ? 'yourself' : data.name} out.`}
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <button type="button" onClick={() => setShareOpen(true)} className="pill pill-primary px-7 py-4" data-cursor="Share">
              <Share2 size={16} /> Share card
            </button>
            <button type="button" onClick={() => void downloadCard()} disabled={downloading} className="pill px-6 py-4 disabled:opacity-60" data-cursor="Download">
              <Download size={16} /> {downloading ? 'Preparing…' : 'Download'}
            </button>
            <button type="button" onClick={copy} className="pill px-6 py-4" data-cursor="Copy">
              {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[12px] text-grey-500">
            <span className="rounded-pill border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide">New</span>
            Story-ready image and caption, built for Instagram.
          </p>

          <div className="mt-6 flex items-center gap-2 rounded-pill border border-border px-5 py-3 text-[13px] text-grey-300">
            <Link2 size={15} strokeWidth={1.5} />
            <span className="font-mono text-[11px]">{host}/w/{data.username}</span>
          </div>

          {isOwner ? (
            <TransitionLink href="/me" className="mt-8 inline-flex items-center gap-2 text-sm text-grey-300 underline decoration-grey-500/60 underline-offset-4 hover:text-text">
              Back to your lists
            </TransitionLink>
          ) : (
            <div className="mt-10 rounded-lg border border-border bg-ink p-6">
              <p className="label">The growth loop, plainly</p>
              <p className="mt-3 text-sm text-grey-300">Take a challenge below, then make a card of your own. That is how this whole thing spreads.</p>
              <TransitionLink href="/me" className="pill pill-primary mt-5 px-6 py-3" data-cursor="Make yours">
                Make your own wrapped
              </TransitionLink>
            </div>
          )}

          {challenges.length > 0 && (
            <div className="mt-8">
              <p className="label">Recent challenges</p>
              <div className="mt-3 flex flex-col gap-2">
                {challenges.slice(0, 4).map((challenge) => (
                  <p key={challenge.id} className="text-[13px] text-grey-300">
                    {challenge.challenger} {challenge.passed ? 'passed' : 'tried'} your {movies.find((movie) => movie.id === challenge.tmdbId)?.title ?? 'movie'} quiz.
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-24 border-t border-border pt-12">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="label">The proof</p>
            <h2 className="mt-3 font-display text-[44px] leading-none tracking-[-0.04em] md:text-[64px]">{`${data.verifiedCount} verified films`}</h2>
          </div>
          <p className="hidden max-w-xs text-right text-sm text-grey-500 md:block">Tap one to challenge. The quiz is short. The questions are not.</p>
        </div>

        {profile.isPrivate && !isOwner ? (
          <div className="mt-10 flex items-center gap-3 rounded-lg border border-border bg-ink p-8 text-grey-300">
            <ShieldCheck size={20} strokeWidth={1.5} />
            This list is private. The wrapped card is still up if you want to send it around.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 md:gap-x-4">
            {movies.map((movie, index) => (
              <button
                key={movie.id}
                type="button"
                onClick={() => setSelected(movie)}
                className="reveal-up group text-left"
                style={{ animationDelay: `${Math.min(index * 0.03, 0.5)}s` }}
                data-cursor="Challenge"
              >
                <div className="aspect-[2/3] overflow-hidden rounded-md transition-transform duration-500 group-hover:-translate-y-1">
                  <PosterImage path={movie.poster} title={movie.title} year={movie.year} />
                </div>
                <p className="mt-2 truncate text-[11px] text-grey-300">{movie.title}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-[500] flex items-center justify-center bg-black/80 p-5 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              className="relative w-full max-w-md rounded-lg border border-border bg-ink p-7"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
            >
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="absolute right-5 top-5 text-grey-500 hover:text-text"><X size={18} /></button>
              <div className="flex gap-5">
                <div className="w-24 shrink-0 overflow-hidden rounded-md">
                  <PosterImage path={selected.poster} title={selected.title} year={selected.year} />
                </div>
                <div className="min-w-0">
                  <p className="label">Challenge</p>
                  <h3 className="mt-2 font-display text-3xl leading-tight tracking-[-0.03em]">{selected.title}</h3>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-grey-500">{selected.year} · {selected.genres[0]}</p>
                  <p className="mt-4 text-[13px] leading-relaxed text-grey-300">
                    Three questions about {selected.title}. Get two right and this counts as your proof too.
                  </p>
                </div>
              </div>
              <TransitionLink
                href={`/quiz/${selected.id}?challenge=${data.username}`}
                className="pill pill-primary mt-7 w-full py-4"
                data-cursor="Challenge"
                onClick={() => {
                  // challenge is recorded once the visitor finishes; kept locally on this device for the demo
                  window.sessionStorage.setItem('watchify:challenge', data.username);
                }}
              >
                <Sparkles size={16} /> Challenge this film
              </TransitionLink>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ShareSheet data={data} open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  );
}
