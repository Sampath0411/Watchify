'use client';

import { useMemo } from 'react';
import type { Movie, WrappedData } from '@/lib/types';
import { useStore, useWrapped } from '@/lib/store';
import { WrappedClient } from './WrappedClient';
import { ShareMissing, WrappedEmpty } from './ShareStates';

export function WrappedResolver({
  username,
  serverData,
  serverMovies,
  serverFound,
  allMovies,
}: {
  username: string;
  serverData: WrappedData;
  serverMovies: Movie[];
  serverFound: boolean;
  allMovies: Movie[];
}) {
  const { profile, userMovies, hydrated, user } = useStore();
  const localData = useWrapped();
  const viewingOwn = !user && hydrated && profile.username.toLowerCase() === username.toLowerCase();

  // Signed in: Postgres is the source of truth. Signed out: use the local demo state.
  const data = user ? serverData : (viewingOwn ? localData : serverData);
  const movies = useMemo(() => {
    if (user || !viewingOwn) return serverMovies;
    const byId = new Map(allMovies.map((movie) => [movie.id, movie]));
    return Object.values(userMovies)
      .filter((item) => item.status === 'watched')
      .map((item) => byId.get(item.tmdbId))
      .filter((movie): movie is Movie => Boolean(movie));
  }, [allMovies, serverMovies, user, viewingOwn, userMovies]);

  // A demo visitor can still see their own card, even though it only lives in this browser.
  if (!serverFound && !viewingOwn) return <ShareMissing username={username} kind="wrapped" />;
  if (movies.length === 0) return <WrappedEmpty name={data.name || username} username={username} />;

  return <WrappedClient data={data} movies={movies} isOwner={viewingOwn} />;
}
