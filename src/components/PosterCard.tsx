'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Bookmark, Check, Heart, Plus } from '@keyline-icons/react';
import { detailPath, quizPath, type Movie } from '@/lib/types';
import { useStore } from '@/lib/store';
import { PosterImage } from './PosterImage';
import { ImdbBadge } from './ImdbBadge';
import { TransitionLink, useNavigate } from './Transition';

export function PosterCard({
  movie,
  index = 0,
  size = 'w342',
  showRank,
  verifiedOnly = false,
}: {
  movie: Movie;
  index?: number;
  size?: 'w342' | 'w780';
  showRank?: number;
  verifiedOnly?: boolean;
}) {
  const { userMovies, setStatus, toggleFavorite, user } = useStore();
  const navigate = useNavigate();
  const entry = userMovies[movie.id];
  const status = entry?.status ?? 'none';
  const isFavorite = Boolean(entry?.isFavorite);
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const revealed = hovered;
  const [flying, setFlying] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const [target, setTarget] = useState({ x: 0, y: 0 });

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 220, damping: 22 });
  const sy = useSpring(my, { stiffness: 220, damping: 22 });
  const rotateX = useTransform(sy, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-6, 6]);

  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onMove = (event: React.PointerEvent) => {
    if (reduced || event.pointerType === 'touch') return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((event.clientX - rect.left) / rect.width - 0.5);
    my.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const addWatchlist = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(detailPath(movie))}`);
      return;
    }
    const rect = ref.current?.getBoundingClientRect();
    if (rect) setOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    setTarget({ x: window.innerWidth / 2 - 20, y: 40 });
    setStatus(movie.id, status === 'watchlist' ? 'none' : 'watchlist');
    if (status !== 'watchlist') {
      setFlying(true);
      window.setTimeout(() => setFlying(false), 700);
    }
  };

  return (
    <div
      className="poster-in relative w-full"
      style={{ animationDelay: `${Math.min(index * 0.045, 0.5)}s` }}
    >
      {showRank !== undefined && (
        <span className="absolute -left-2 -top-3 z-20 font-display text-4xl italic leading-none text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{showRank}</span>
      )}
      <motion.div
        ref={ref}
        className="relative aspect-[2/3] w-full cursor-pointer"
        style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY, transformPerspective: 900 }}
        onPointerMove={onMove}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => { setHovered(false); mx.set(0); my.set(0); }}
        onClick={() => navigate(detailPath(movie))}
        data-cursor="Open"
        role="link"
        tabIndex={0}
        onKeyDown={(event) => { if (event.key === 'Enter') navigate(detailPath(movie)); }}
      >
        {status === 'watched' && (
          <motion.span
            className="absolute -right-2 -top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white text-black shadow-lg"
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 16 }}
            title="Verified watched"
          >
            <Check size={16} strokeWidth={2.5} />
          </motion.span>
        )}
        {status === 'watchlist' && (
          <span className="absolute -right-2 -top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-black/60 text-white backdrop-blur" title="On your watchlist">
            <Bookmark size={14} strokeWidth={2} />
          </span>
        )}
        {isFavorite && (
          <span className={`absolute -right-2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white text-black ${status !== 'none' ? 'top-12' : '-top-2'}`} title="Favorite">
            <Heart size={13} fill="currentColor" strokeWidth={0} />
          </span>
        )}

        <div className="h-full w-full overflow-hidden rounded-md bg-ink-2">
          <PosterImage path={movie.poster} title={movie.title} year={movie.year} size={size} />
        </div>

        {movie.imdbRating && (
          <div className={`absolute left-3 z-10 rounded-pill bg-white/95 shadow-sm ${showRank !== undefined ? 'top-14' : 'top-3'}`} onClick={(event) => event.stopPropagation()}>
            <ImdbBadge movie={movie} compact inverted />
          </div>
        )}

        <motion.div
          className={`absolute inset-0 flex flex-col justify-end rounded-md bg-gradient-to-t from-black via-black/40 to-transparent p-3 ${revealed ? '' : 'pointer-events-none'}`}
          animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : 12 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="font-display text-[19px] leading-tight tracking-[-0.02em] text-white">{movie.title}</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-white/60">{movie.year}</p>
          <div className="mt-3 flex items-center gap-2" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              aria-label={status === 'watchlist' ? 'Remove from watchlist' : 'Add to watchlist'}
              onClick={addWatchlist}
              className="flex h-9 w-9 items-center justify-center rounded-pill border border-white/40 bg-black/30 text-white backdrop-blur transition-transform hover:scale-110 active:scale-95"
              data-cursor="Save"
            >
              {status === 'watchlist' ? <Check size={15} /> : <Bookmark size={15} />}
            </button>
            {verifiedOnly ? (
              <button
                type="button"
                aria-label="Remove from favorites"
                onClick={(event) => { event.stopPropagation(); if (!user) { navigate('/login?next=%2Fme'); return; } toggleFavorite(movie.id); }}
                className="flex h-9 w-9 items-center justify-center rounded-pill border border-white/40 bg-black/30 text-white backdrop-blur transition-transform hover:scale-110 active:scale-95"
                data-cursor="Unfavorite"
              >
                <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
            ) : (
              <TransitionLink
                href={user ? quizPath(movie) : `/login?next=${encodeURIComponent(quizPath(movie))}`}
                aria-label={user ? 'Take the proof quiz' : 'Sign in to take the proof quiz'}
                className="flex h-9 w-9 items-center justify-center rounded-pill bg-white text-black transition-transform hover:scale-110 active:scale-95"
                data-cursor="Prove it"
                onClick={() => undefined}
              >
                <Plus size={16} strokeWidth={2.2} />
              </TransitionLink>
            )}
          </div>
        </motion.div>

        {/* Shown only where hover does not exist: @media (hover: none) in globals.css. */}
        {verifiedOnly ? (
          <button
            type="button"
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            onClick={(event) => { event.stopPropagation(); if (!user) { navigate('/login?next=%2Fme'); return; } toggleFavorite(movie.id); }}
            className="poster-touch-add glass-dark absolute bottom-3 right-3 z-30 h-11 w-11 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95"
          >
            <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        ) : status !== 'watched' ? (
          <button
            type="button"
            aria-label={status === 'watchlist' ? 'Remove from watchlist' : 'Add to watchlist'}
            onClick={addWatchlist}
            className="poster-touch-add glass-dark absolute bottom-3 right-3 z-30 h-11 w-11 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95"
          >
            {status === 'watchlist' ? <Check size={18} strokeWidth={2.4} /> : <Plus size={19} strokeWidth={2.4} />}
          </button>
        ) : null}
      </motion.div>

      <div className="mt-3 px-0.5">
        <TransitionLink href={detailPath(movie)} className="block">
          <p className="truncate text-[13px] font-medium leading-tight text-text">{movie.title}</p>
        </TransitionLink>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-grey-500">{movie.year} · {movie.genres.slice(0, 2).join(' / ') || 'Film'}{movie.mediaType === 'tv' ? ' · TV' : ''}</p>
      </div>

      {flying && (
        <motion.div
          className="pointer-events-none fixed z-[900] h-12 w-12 rounded-full bg-white"
          style={{ left: origin.x - 24, top: origin.y - 24 }}
          initial={{ scale: 1, opacity: 0.9 }}
          animate={{ left: target.x, top: target.y, scale: 0.15, opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
    </div>
  );
}
