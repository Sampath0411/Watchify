'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { MOVIE_BY_ID } from './seed';
import type { Movie } from './types';

/**
 * Resolves any TMDB id to a Movie, including ids outside the seed catalogue.
 * Without this, films added from search disappear from lists and wrapped counts.
 */
export function useMovieResolver(ids: number[], extra: Movie[] = []): Map<number, Movie> {
  const [fetched, setFetched] = useState<Record<number, Movie>>({});
  const asked = useRef<Set<number>>(new Set());
  const key = ids.join(',');

  const extraMap = useMemo(() => {
    const map = new Map<number, Movie>();
    extra.forEach((movie) => map.set(movie.id, movie));
    return map;
  }, [extra]);

  useEffect(() => {
    let cancelled = false;
    const missing = key ? key.split(',').map(Number) : [];
    missing.forEach((id) => {
      if (MOVIE_BY_ID.has(id) || extraMap.has(id) || asked.current.has(id)) return;
      asked.current.add(id);
      fetch(`/api/movies/${id}`)
        .then((response) => (response.ok ? response.json() : null))
        .then((movie: Movie | null) => {
          if (movie && !cancelled) setFetched((prev) => (prev[id] ? prev : { ...prev, [id]: movie }));
        })
        .catch(() => undefined);
    });
    return () => {
      cancelled = true;
    };
  }, [key, extraMap]);

  return useMemo(() => {
    const map = new Map<number, Movie>(MOVIE_BY_ID);
    extraMap.forEach((movie, id) => map.set(id, movie));
    Object.entries(fetched).forEach(([id, movie]) => map.set(Number(id), movie));
    return map;
  }, [extraMap, fetched]);
}
