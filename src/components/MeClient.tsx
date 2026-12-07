'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion, Reorder } from 'framer-motion';
import { ArrowRight, GripVertical, Heart, Share2 } from '@keyline-icons/react';
import type { Movie } from '@/lib/types';
import { useStore } from '@/lib/store';
import { useMovieResolver } from '@/lib/use-movie-resolver';
import { PosterCard } from './PosterCard';
import { PosterImage } from './PosterImage';
import { TransitionLink } from './Transition';

type Tab = 'watched' | 'watchlist' | 'favorites';

const tabs: { id: Tab; label: string }[] = [
  { id: 'watched', label: 'Watched' },
  { id: 'watchlist', label: 'Watchlist' },
  { id: 'favorites', label: 'Favorites' },
];

export function MeClient({ allMovies }: { allMovies: Movie[] }) {
  const { profile, userMovies, reorderFavorites, hydrated, user } = useStore();
  const [tab, setTab] = useState<Tab>('watched');
  const ids = useMemo(() => Object.keys(userMovies).map(Number), [userMovies]);
  const byId = useMovieResolver(ids, allMovies);

  const watched = Object.values(userMovies)
    .filter((item) => item.status === 'watched')
    .sort((a, b) => (b.verifiedAt ?? '').localeCompare(a.verifiedAt ?? ''))
    .map((item) => byId.get(item.tmdbId))
    .filter((movie): movie is Movie => Boolean(movie));

  const watchlist = Object.values(userMovies)
    .filter((item) => item.status === 'watchlist')
    .map((item) => byId.get(item.tmdbId))
    .filter((movie): movie is Movie => Boolean(movie));

  const favorites = Object.values(userMovies)
    .filter((item) => item.isFavorite)
    .sort((a, b) => (a.favoriteRank ?? 99) - (b.favoriteRank ?? 99))
    .map((item) => byId.get(item.tmdbId))
    .filter((movie): movie is Movie => Boolean(movie));

  const hours = Math.round(watched.reduce((sum, movie) => sum + movie.runtime, 0) / 60);

  if (hydrated && !user) {
    return (
      <div className="mx-auto max-w-[900px] px-5 pb-24 pt-32 md:px-10 md:pt-44">
        <p className="label">Your stuff</p>
        <h1 className="mt-4 font-display text-[64px] leading-[0.9] tracking-[-0.045em] md:text-[110px]">
          My lists<span className="text-grey-500">.</span>
        </h1>
        <div className="glass mt-12 rounded-lg p-8 text-center md:p-12">
          <p className="font-display text-3xl leading-tight">Sign in to see your lists.</p>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-grey-300">
            Your watchlist, verified films and favorites are saved to your account. Browse freely — sign in when a film is worth keeping.
          </p>
          <TransitionLink href="/login?next=%2Fme" className="pill pill-primary mt-7 px-7 py-4" data-cursor="Sign in">Sign in to continue</TransitionLink>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-32 md:px-10 md:pt-44">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="label">Your stuff</p>
          <h1 className="mt-4 font-display text-[64px] leading-[0.9] tracking-[-0.045em] md:text-[110px]">
            My lists<span className="text-grey-500">.</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-5 rounded-pill border border-border px-6 py-3">
            <span className="font-display text-2xl">{hydrated ? watched.length : '—'}</span><span className="label">Verified</span>
            <span className="h-4 w-px bg-border" />
            <span className="font-display text-2xl">{hydrated ? `${hours}h` : '—'}</span><span className="label">Watched</span>
          </div>
          <TransitionLink href={`/l/${profile.username}`} className="pill px-6 py-3" data-cursor="Share list">
            <Share2 size={16} /> Share watchlist
          </TransitionLink>
          <TransitionLink href={`/w/${profile.username}`} className="pill pill-primary px-6 py-3" data-cursor="Wrapped">
            <Share2 size={16} /> Your wrapped
          </TransitionLink>
        </div>
      </div>

      <div className="sticky top-24 z-40 mt-12 flex justify-center">
        <div className="glass inline-flex rounded-pill p-1.5">
          {tabs.map((item) => {
            const active = tab === item.id;
            const count = item.id === 'watched' ? watched.length : item.id === 'watchlist' ? watchlist.length : favorites.length;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative flex min-h-[44px] items-center gap-2 rounded-pill px-5 py-3 text-[13px] font-medium transition-colors ${active ? 'text-black' : 'text-grey-300 hover:text-text'}`}
                data-cursor="Switch"
              >
                {active && <motion.span layoutId="me-tab" className="absolute inset-0 -z-10 rounded-pill bg-white" transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} />}
                {item.label}
                <span className={`font-mono text-[10px] ${active ? 'opacity-60' : 'opacity-40'}`}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {tab === 'favorites' ? (
              favorites.length === 0 ? (
                <Empty title="No favorites yet." body="Verify a movie first, then you can pin up to twenty of them here." href="/browse" cta="Find a film" />
              ) : (
                <>
                  <p className="label mb-6">Drag to reorder · max 20</p>
                  <Reorder.Group axis="x" values={favorites.map((movie) => movie.id)} onReorder={(ids) => reorderFavorites(ids)} className="scroller-x flex snap-x snap-proximity gap-4 overflow-x-auto pb-6">
                    {favorites.map((movie, index) => (
                      <Reorder.Item key={movie.id} value={movie.id} className="w-[160px] shrink-0 snap-start cursor-grab active:cursor-grabbing md:w-[210px]">
                        <div className="flex items-start gap-2">
                          <span className="font-display text-4xl italic leading-none text-grey-500">{index + 1}</span>
                          <GripVertical size={14} className="mt-2 text-grey-500" />
                        </div>
                        <TransitionLink href={`/movie/${movie.id}`} className="mt-2 block aspect-[2/3] overflow-hidden rounded-md" data-cursor="Open">
                          <PosterImage path={movie.poster} title={movie.title} year={movie.year} />
                        </TransitionLink>
                        <p className="mt-3 truncate text-[13px] font-medium">{movie.title}</p>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                </>
              )
            ) : (
              <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 md:gap-x-5">
                {(tab === 'watched' ? watched : watchlist).map((movie, index) => (
                  <PosterCard key={movie.id} movie={movie} index={index} verifiedOnly={tab === 'watched'} />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {tab !== 'favorites' && (tab === 'watched' ? watched : watchlist).length === 0 && hydrated && (
        <Empty
          title={tab === 'watched' ? 'Nothing verified yet.' : 'The watchlist is empty.'}
          body={tab === 'watched' ? 'Pick a film you have genuinely seen and pass its quiz. That is the whole trick.' : 'A bookmark costs nothing. Add anything you want to get around to.'}
          href="/browse"
          cta="Browse films"
        />
      )}

      <div className="mt-24 rounded-lg border border-border bg-ink p-8 md:p-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label">The shareable bit</p>
            <h2 className="mt-4 max-w-lg font-display text-[44px] leading-[0.98] tracking-[-0.04em] md:text-[68px]">
              Send it. Let them <span className="italic">call your bluff.</span>
            </h2>
          </div>
          <TransitionLink href={`/w/${profile.username}`} className="pill pill-primary px-7 py-4 shrink-0" data-cursor="Wrapped">
            Open wrapped <ArrowRight size={16} />
          </TransitionLink>
        </div>
      </div>
    </div>
  );
}

function Empty({ title, body, href, cta }: { title: string; body: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <Heart size={22} strokeWidth={1.5} className="text-grey-500" />
      <h3 className="mt-6 font-display text-4xl tracking-[-0.03em]">{title}</h3>
      <p className="mt-3 max-w-sm text-sm text-grey-500">{body}</p>
      <TransitionLink href={href} className="pill mt-7">{cta} <ArrowRight size={15} /></TransitionLink>
    </div>
  );
}
