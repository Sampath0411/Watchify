'use client';

import { useMemo } from 'react';
import type { Movie } from '@/lib/types';
import { useStore } from '@/lib/store';
import { MOVIES } from '@/lib/seed';
import { WatchlistClient } from './WatchlistClient';
import { ShareMissing } from './ShareStates';

export function ListResolver({
  username,
  serverName,
  serverMovies,
  serverFound,
}: {
  username: string;
  serverName: string;
  serverMovies: Movie[];
  serverFound: boolean;
}) {
  const { profile, userMovies, hydrated, user } = useStore();
  const viewingOwn = !user && hydrated && profile.username.toLowerCase() === username.toLowerCase();

  const movies = useMemo(() => {
    if (user || !viewingOwn) return serverMovies;
    const byId = new Map(MOVIES.map((movie) => [movie.id, movie]));
    return Object.values(userMovies)
      .filter((item) => item.status === 'watchlist')
      .map((item) => byId.get(item.tmdbId))
      .filter((movie): movie is Movie => Boolean(movie));
  }, [serverMovies, user, viewingOwn, userMovies]);

  if (!serverFound && !viewingOwn) return <ShareMissing username={username} kind="watchlist" />;

  return <WatchlistClient username={username} name={viewingOwn ? profile.name : serverName} movies={movies} />;
}
