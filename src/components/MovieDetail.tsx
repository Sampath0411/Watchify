'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Bookmark, Check, Clock3, Heart, Play, ShieldCheck, Trophy } from '@keyline-icons/react';
import { quizPath, type Movie } from '@/lib/types';
import { useStore } from '@/lib/store';
import { PosterImage } from './PosterImage';
import { ImdbBadge } from './ImdbBadge';
import { TransitionLink } from './Transition';
import { formatVotes } from '@/lib/imdb-format';

const COOLDOWN = 6 * 60 * 60 * 1000;
const CAST_IMAGE = 'https://image.tmdb.org/t/p/w185';

function CastAvatar({ name, profile }: { name: string; profile?: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('');

  if (!profile || failed) {
    return (
      <div className="mx-auto flex h-[76px] w-[76px] items-center justify-center rounded-pill border border-border bg-surface font-display text-2xl text-grey-300">
        {initials}
      </div>
    );
  }

  return (
    <img
      src={`${CAST_IMAGE}${profile}`}
      alt={name}
      loading="lazy"
      width={76}
      height={76}
      onError={() => setFailed(true)}
      className="mx-auto h-[76px] w-[76px] rounded-pill border border-border object-cover grayscale transition-[filter] duration-500 hover:grayscale-0"
    />
  );
}

function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);
  const remaining = Math.max(0, target - now);
  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  return { remaining, label: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}` };
}

function Cooldown({ until }: { until: number }) {
  const { remaining, label } = useCountdown(until);
  if (remaining <= 0) return null;
  return (
    <div className="flex items-center gap-2 rounded-pill border border-border px-5 py-3 text-sm text-grey-300">
      <Clock3 size={16} strokeWidth={1.5} />
      <span>Come back in <span className="font-mono text-text">{label}</span></span>
    </div>
  );
}

export function MovieDetail({ movie, related }: { movie: Movie; related: Movie[] }) {
  const { userMovies, setStatus, toggleFavorite, lastAttemptFor, hydrated, user } = useStore();
  const entry = userMovies[movie.id];
  const status = entry?.status ?? 'none';
  const verified = status === 'watched' && Boolean(entry?.verifiedAt);
  const last = lastAttemptFor(movie.id);
  const failedAt = last && !last.passed ? new Date(last.createdAt).getTime() : 0;
  const cooldownUntil = failedAt ? failedAt + COOLDOWN : 0;
  const onCooldown = cooldownUntil > Date.now();
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-32 md:px-10 md:pt-44">
      <TransitionLink href="/browse" className="label inline-flex items-center gap-2 text-grey-500 transition-colors hover:text-text">
        ← Back to browse
      </TransitionLink>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(280px,420px)_minmax(0,1fr)] lg:gap-20">
        <motion.div
          className="w-full min-w-0 lg:sticky lg:top-32 lg:self-start"
          initial={{ opacity: 0, y: 30, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="aspect-[2/3] w-full overflow-hidden rounded-md">
            <PosterImage path={movie.poster} title={movie.title} year={movie.year} size="w780" priority />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="label rounded-pill border border-border px-3 py-2">{movie.year}</span>
            <span className="label rounded-pill border border-border px-3 py-2">{movie.runtime || '?'} min</span>
            <span className="label rounded-pill border border-border px-3 py-2">{movie.language}</span>
            <ImdbBadge movie={movie} />
            {movie.imdbVotes && <span className="label hidden xl:inline">{formatVotes(movie.imdbVotes)} votes</span>}
          </div>
        </motion.div>

        <div className="min-w-0">
          <motion.h1
            className="max-w-3xl font-display text-[clamp(48px,8vw,100px)] leading-[0.92] tracking-[-0.045em]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            {movie.title}
          </motion.h1>

          {movie.tagline && <p className="mt-6 font-display text-2xl italic text-grey-300 md:text-3xl">{movie.tagline}</p>}

          <div className="mt-6 flex flex-wrap gap-2">
            {movie.genres.map((genre) => (
              <TransitionLink key={genre} href={`/browse?genre=${encodeURIComponent(genre)}`} className="label inline-flex min-h-[44px] items-center rounded-pill border border-border px-4 py-2 transition-colors hover:border-white">
                {genre}
              </TransitionLink>
            ))}
          </div>

          <p className="body-copy mt-9 max-w-2xl text-[17px]">{movie.overview}</p>

          {movie.trailerKey && (
            <div className="mt-9">
              {playing ? (
                <div className="aspect-video w-full max-w-2xl overflow-hidden rounded-lg border border-border">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${movie.trailerKey}?autoplay=1&rel=0`}
                    title={`${movie.title} trailer`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              ) : (
                <button type="button" onClick={() => setPlaying(true)} className="pill px-6 py-3" data-cursor="Play">
                  <Play size={16} strokeWidth={1.5} /> Watch the trailer
                </button>
              )}
            </div>
          )}

          <div className="mt-10 flex flex-col gap-3 sm:max-w-md">
            {user ? (
              <button
                type="button"
                onClick={() => setStatus(movie.id, status === 'watchlist' ? 'none' : 'watchlist')}
                className={`pill justify-start px-6 py-4 text-[15px] ${status === 'watchlist' ? 'border-white text-white' : ''}`}
                data-cursor="Toggle"
              >
                <Bookmark size={17} strokeWidth={1.5} fill={status === 'watchlist' ? 'currentColor' : 'none'} />
                {status === 'watchlist' ? 'On your watchlist — remove' : 'Add to watchlist'}
              </button>
            ) : (
              <TransitionLink href={`/login?next=${encodeURIComponent(`/movie/${movie.id}`)}`} className="pill pill-primary justify-start px-6 py-4 text-[15px]" data-cursor="Sign in">
                <Bookmark size={17} strokeWidth={1.5} />
                Sign in to add to watchlist
                <ArrowRight size={16} className="ml-auto" />
              </TransitionLink>
            )}

            {verified ? (
              <div className="flex items-center gap-3 rounded-pill bg-white px-6 py-4 text-[15px] font-medium text-black">
                <ShieldCheck size={18} strokeWidth={2} />
                Verified watched
                {entry?.verifiedAt && <span className="ml-auto font-mono text-[10px] opacity-60">{new Date(entry.verifiedAt).toLocaleDateString()}</span>}
              </div>
            ) : mounted && onCooldown && hydrated ? (
              <Cooldown until={cooldownUntil} />
            ) : (
              <TransitionLink href={user ? quizPath(movie) : `/login?next=${encodeURIComponent(quizPath(movie))}`} className="pill pill-primary justify-start px-6 py-4 text-[15px]" data-cursor="Prove it">
                <Check size={17} strokeWidth={2} />
                {user ? 'I’ve watched this — take the quiz' : 'Sign in to take the quiz'}
                <ArrowRight size={16} className="ml-auto" />
              </TransitionLink>
            )}

            {user && (
              <button
                type="button"
                onClick={() => toggleFavorite(movie.id)}
                disabled={!verified}
                className={`pill justify-start px-6 py-4 text-[15px] disabled:cursor-not-allowed disabled:opacity-35 ${entry?.isFavorite ? 'border-white' : ''}`}
                data-cursor="Favorite"
              >
                <Heart size={17} strokeWidth={1.5} fill={entry?.isFavorite ? 'currentColor' : 'none'} />
                {entry?.isFavorite ? 'One of your favorites' : verified ? 'Make it a favorite' : 'Verify first to favorite'}
              </button>
            )}
          </div>

          <p className="mt-5 max-w-md text-[13px] leading-relaxed text-grey-500">
            {!user
              ? 'Sign-in required. Your watchlist, verified films and favorites are saved to your account.'
              : verified
                ? 'You cleared the quiz for this one. It is on your list for real.'
                : 'A tick here has to be earned. Three questions, two right, six hours if you miss.'}
          </p>

          {movie.director && (
            <div className="mt-12 border-t border-border pt-8">
              <p className="label">Directed by</p>
              <p className="mt-2 font-display text-3xl tracking-[-0.02em]">{movie.director}</p>
            </div>
          )}

          {movie.cast.length > 0 && (
            <div className="mt-10">
              <div className="flex items-baseline justify-between gap-4">
                <p className="label">Cast</p>
                <p className="hidden font-mono text-[10px] uppercase tracking-wider text-grey-500 md:block">Scroll →</p>
              </div>
              <div className="scroller-x -mx-5 mt-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:px-0">
                {movie.cast.map((person, index) => (
                  <div key={`${person.name}-${index}`} className="reveal-up w-[92px] shrink-0 snap-start text-center" style={{ animationDelay: `${index * 0.04}s` }}>
                    <CastAvatar name={person.name} profile={person.profile} />
                    <p className="mt-3 truncate text-[12px] font-medium text-text">{person.name}</p>
                    <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-wider text-grey-500">{person.character}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {related.length > 0 && (
            <div className="mt-14 border-t border-border pt-10">
              <p className="label">More like this</p>
              <div className="scroller-x mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3">
                {related.map((item) => (
                  <TransitionLink key={item.id} href={`/movie/${item.id}`} className="w-[92px] shrink-0 snap-start" data-cursor="Open">
                    <div className="aspect-[2/3] overflow-hidden rounded-md"><PosterImage path={item.poster} title={item.title} year={item.year} /></div>
                    <p className="mt-2 truncate text-[11px] text-grey-300">{item.title}</p>
                  </TransitionLink>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
