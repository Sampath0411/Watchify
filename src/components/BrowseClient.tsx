'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from '@keyline-icons/react';
import type { Movie } from '@/lib/types';
import type { BrowseResponse } from '@/lib/tmdb';
import { MOVIES } from '@/lib/seed';
import { PosterCard } from './PosterCard';
import { useStore } from '@/lib/store';

const sorts = [
  { value: 'popular', label: 'Popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Top rated' },
  { value: 'oldest', label: 'Oldest first' },
];

function ChipRow({
  options,
  value,
  onChange,
  label,
}: {
  options: string[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="label mr-1 hidden shrink-0 lg:block">{label}</span>
      {options.map((option) => {
        const active = value === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(active ? undefined : option)}
            className={`relative inline-flex min-h-[44px] items-center rounded-pill px-4 py-2 text-[13px] transition-colors ${active ? 'text-black' : 'text-grey-300 hover:text-white'}`}
            data-cursor="Filter"
          >
            {active && <motion.span layoutId={`chip-${label}`} className="absolute inset-0 -z-10 rounded-pill bg-white" transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} />}
            {option}
          </button>
        );
      })}
    </div>
  );
}

const FEATURED_IDS = [157336, 27205, 155, 496243, 244786, 329865, 545611, 324857, 419430, 120467, 313369, 438631];

export function BrowseClient({
  initial,
  genres,
  years,
  languages,
}: {
  initial: BrowseResponse;
  genres: string[];
  years: number[];
  languages: string[];
}) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [genre, setGenre] = useState<string>();
  const [year, setYear] = useState<string>();
  const [language, setLanguage] = useState<string>();
  const [sort, setSort] = useState('popular');
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const requestId = useRef(0);
  const { user } = useStore();
  const featuredRef = useRef<HTMLDivElement>(null);

  const scrollFeatured = (direction: 1 | -1) => {
    featuredRef.current?.scrollBy({ left: direction * 380, behavior: 'smooth' });
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialGenre = params.get('genre');
    if (initialGenre && genres.includes(initialGenre)) {
      setGenre(initialGenre);
      return;
    }
    // No URL genre: start from the signed-in user's onboarding preference.
    if (user) {
      try {
        const raw = window.localStorage.getItem(`watchify:prefs:${user.id}`);
        const prefs = raw ? JSON.parse(raw) as { genres?: string[] } : null;
        const first = prefs?.genres?.find((genre) => genres.includes(genre));
        if (first) setGenre(first);
      } catch { /* no saved preferences yet */ }
    }
  }, [genres, user]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const id = ++requestId.current;
    setLoading(true);
    setFetchError(false);
    const params = new URLSearchParams({ sort, page: '1' });
    if (debounced) params.set('q', debounced);
    if (genre) params.set('genre', genre);
    if (year) params.set('year', year);
    if (language) params.set('language', language);
    fetch(`/api/movies?${params}`)
      .then((response) => response.json())
      .then((result: BrowseResponse) => { if (id === requestId.current) setData(result); })
      .catch(() => { if (id === requestId.current) setFetchError(true); })
      .finally(() => { if (id === requestId.current) setLoading(false); });
  }, [debounced, genre, year, language, sort]);

  const loadMore = async () => {
    if (loading || data.page >= data.totalPages) return;
    const params = new URLSearchParams({ sort, page: String(data.page + 1) });
    if (debounced) params.set('q', debounced);
    if (genre) params.set('genre', genre);
    if (year) params.set('year', year);
    if (language) params.set('language', language);
    setLoading(true);
    setFetchError(false);
    try {
      const response = await fetch(`/api/movies?${params}`);
      if (!response.ok) throw new Error('Could not load more films');
      const result: BrowseResponse = await response.json();
      setData((prev) => ({
        ...result,
        results: Array.from(new Map([...prev.results, ...result.results].map((movie) => [`${movie.mediaType ?? 'movie'}:${movie.id}`, movie])).values()),
      }));
    } catch {
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setQuery('');
    setGenre(undefined);
    setYear(undefined);
    setLanguage(undefined);
    setSort('popular');
  };

  const hasFilters = Boolean(query || genre || year || language || sort !== 'popular');
  // A poster should appear once on this page: the Proof-ready row is hidden while
  // filtering or searching, and its films are excluded from the grid otherwise.
  const featured = MOVIES.filter((movie) => FEATURED_IDS.includes(movie.id));
  const featuredIds = new Set(featured.map((movie) => movie.id));
  const uniqueResults = Array.from(new Map(data.results.map((movie: Movie) => [`${movie.mediaType ?? 'movie'}:${movie.id}`, movie])).values());
  const results = hasFilters ? uniqueResults : uniqueResults.filter((movie: Movie) => !featuredIds.has(movie.id));

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-32 md:px-10 md:pt-40">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label">The library</p>
          <h1 className="mt-4 font-display text-[58px] leading-[0.9] tracking-[-0.04em] md:text-[100px]">Browse<span className="text-grey-500">.</span></h1>
        </div>
        <p className="max-w-sm text-sm text-grey-500 md:text-right">
          Add to your watchlist freely. Getting it onto Watched takes a little more.
        </p>
      </div>

      {!hasFilters && (
        <div className="mt-12 border-t border-border pt-8">
          <div className="flex items-end justify-between gap-5">
            <div>
              <p className="label">Proof-ready</p>
              <p className="mt-2 text-[13px] text-grey-500">Twelve hand-written questions each. These are the films to start with.</p>
            </div>
            <div className="hidden shrink-0 items-center gap-2 md:flex">
              <span className="label mr-2">Swipe</span>
              <button type="button" onClick={() => scrollFeatured(-1)} aria-label="Scroll proof-ready films back" className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:bg-surface-2">
                <ChevronLeft size={17} />
              </button>
              <button type="button" onClick={() => scrollFeatured(1)} aria-label="Scroll proof-ready films forward" className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:bg-surface-2">
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
          <div ref={featuredRef} className="scroller-x -mx-4 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:px-0">
            {featured.map((movie) => (
              <div key={movie.id} className="w-[140px] shrink-0 snap-start md:w-[180px]">
                <PosterCard movie={movie} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="glass sticky top-24 z-50 mt-10 -mx-4 rounded-lg px-4 py-4 md:mx-0 md:px-5">
        <div className="flex items-center gap-3">
          <div className="glass flex flex-1 items-center gap-3 rounded-pill px-5 py-3 focus-within:border-white/60">
            <Search size={17} strokeWidth={1.5} className="shrink-0 text-grey-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search films…"
              aria-label="Search films"
              className="w-full bg-transparent text-[15px] text-text outline-none placeholder:text-grey-500"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="text-grey-500 hover:text-text"><X size={15} /></button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-pill border border-border transition-colors hover:bg-surface-2"
            aria-label="Toggle filters"
            data-cursor="Filters"
          >
            <SlidersHorizontal size={17} strokeWidth={1.5} />
          </button>
        </div>

        {showFilters && (
          <button type="button" aria-label="Close filters" onClick={() => setShowFilters(false)} className="fixed inset-0 z-[110] bg-black/60 md:hidden" />
        )}
        <motion.div
          initial={false}
          animate={{ height: showFilters ? 'auto' : 0, opacity: showFilters ? 1 : 0 }}
          className={showFilters
            ? 'glass fixed inset-x-0 bottom-0 z-[120] max-h-[85dvh] overflow-y-auto rounded-t-[28px] px-5 pt-5 shadow-2xl md:static md:z-auto md:max-h-none md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:px-0 md:pt-5 md:shadow-none'
            : 'hidden overflow-hidden md:block'}
          style={showFilters ? { paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' } : undefined}
        >
          <div className="flex flex-col gap-4 md:pt-5">
            <div className="flex items-center justify-between md:hidden">
              <p className="font-display text-2xl">Filters</p>
              <button type="button" onClick={() => setShowFilters(false)} aria-label="Close filters" className="flex h-11 w-11 items-center justify-center rounded-full border border-border">
                <X size={18} />
              </button>
            </div>
            <ChipRow label="Genre" options={genres} value={genre} onChange={setGenre} />
            <div className="flex flex-wrap gap-5">
              <ChipRow label="Year" options={years.slice(0, 12).map(String)} value={year} onChange={setYear} />
              <ChipRow label="Language" options={languages} value={language} onChange={setLanguage} />
            </div>
            <ChipRow label="Sort" options={sorts.map((item) => item.label)} value={sorts.find((item) => item.value === sort)?.label} onChange={(label) => setSort(sorts.find((item) => item.label === label)?.value ?? 'popular')} />
            {hasFilters && (
              <button type="button" onClick={clear} className="self-start text-[12px] text-grey-500 underline decoration-grey-500/50 underline-offset-4 hover:text-text">Clear all filters</button>
            )}
            <button type="button" onClick={() => setShowFilters(false)} className="pill pill-primary mt-3 w-full justify-center py-4 md:hidden">
              Show results
            </button>
          </div>
        </motion.div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="label">
          {loading
            ? 'Looking…'
            : `${(hasFilters ? data.totalResults : results.length).toLocaleString()} films`}
          {data.source === 'seed' ? ' · offline catalogue' : ''}
        </p>
      </div>

      {fetchError && (
        <p className="mt-5 rounded-md border border-red/40 px-4 py-3 text-[13px] text-red" role="alert">
          Could not refresh the catalogue. Showing the last films we loaded.
        </p>
      )}

      {results.length === 0 && !loading ? (
        <div className="mt-20 flex flex-col items-center text-center">
          <p className="font-display text-4xl italic">Nothing there.</p>
          <p className="mt-3 text-sm text-grey-500">Try a different search or clear a filter or two.</p>
          <button type="button" onClick={clear} className="pill mt-6">Reset filters</button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-5">
          {results.map((movie: Movie, index: number) => (
            <div key={`${movie.mediaType ?? 'movie'}:${movie.id}`} className={index % 7 === 3 ? 'md:mt-10' : index % 7 === 5 ? 'md:mt-5' : ''}>
              <PosterCard movie={movie} index={index} />
            </div>
          ))}
        </div>
      )}

      <div className="mt-14 flex justify-center">
        {data.page < data.totalPages ? (
          <button type="button" onClick={loadMore} disabled={loading} className="pill px-8 py-4">
            {loading ? 'Loading more…' : 'Load more films'}
          </button>
        ) : (
          <p className="label">That’s the whole list. For now.</p>
        )}
      </div>
    </div>
  );
}
