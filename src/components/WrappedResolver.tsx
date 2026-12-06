'use client';

import { useMemo } from 'react';
import type { Movie, WrappedData } from '@/lib/types';
import { useStore, useWrapped } from '@/lib/store';
import { WrappedClient } from './WrappedClient';

export function WrappedResolver({
  username,
  serverData,
  serverMovies,
  allMovies,
}: {
  username: string;
  serverData: WrappedData;
  serverMovies: Movie[];
  allMovies: Movie[];
}) {
  const { profile, userMovies, hydrated } = useStore();
  const localData = useWrapped();
  const isOwner = profile.username.toLowerCase() === username.toLowerCase() && hydrated;

  const data = isOwner ? localData : serverData;
  const movies = useMemo(() => {
    if (!isOwner) return serverMovies;
    const byId = new Map(allMovies.map((movie) => [movie.id, movie]));
    return Object.values(userMovies)
      .filter((item) => item.status === 'watched')
      .map((item) => byId.get(item.tmdbId))
      .filter((movie): movie is Movie => Boolean(movie));
  }, [allMovies, isOwner, serverMovies, userMovies]);

  return <WrappedClient data={data} movies={movies} isOwner={isOwner} />;
}
