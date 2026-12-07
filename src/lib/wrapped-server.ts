import 'server-only';
import { MOVIE_BY_ID, wrappedFor, type DemoProfile } from './seed';
import { getMovie } from './tmdb';
import type { Movie } from './types';
import { createClient } from './supabase/server';
import { getDemoProfile } from './seed';
import type { WrappedData } from './types';

const BLANK: DemoProfile = {
  username: '',
  name: '',
  bio: '',
  avatar: '',
  verified: [],
  favorites: [],
  watchlist: [],
};

export async function getWrapped(username: string): Promise<{ data: WrappedData; movies: Movie[]; found: boolean }> {
  const demo = getDemoProfile(username);
  let profile: DemoProfile = demo ?? { ...BLANK, username, name: username };
  let found = Boolean(demo);

  const client = await createClient();
  if (client) {
    try {
      const hit = await client.from('profiles').select('*').eq('username', username).maybeSingle();
      if (hit.data) {
        found = true;
        const row = hit.data as Record<string, unknown>;
        const moviesResponse = await client.from('user_movies').select('*').eq('user_id', row.id).eq('status', 'watched');
        const rows = (moviesResponse.data ?? []) as Record<string, unknown>[];
        profile = {
          username,
          name: String(row.name ?? username),
          bio: String(row.bio ?? ''),
          avatar: String(row.avatar_url ?? ''),
          verified: rows.map((item) => Number(item.tmdb_id)),
          favorites: rows
            .filter((item) => item.is_favorite)
            .sort((a, b) => Number(a.favorite_rank ?? 99) - Number(b.favorite_rank ?? 99))
            .map((item) => Number(item.tmdb_id)),
          watchlist: [],
        };
      }
    } catch {
      // Supabase unreachable — fall back to the seeded profile.
    }
  }

  if (!found) {
    return { data: wrappedFor(profile), movies: [], found: false };
  }

  const movieById = new Map<number, Movie>(MOVIE_BY_ID);
  for (const id of profile.verified) {
    if (movieById.has(id)) continue;
    try {
      const movie = await getMovie(id);
      if (movie) movieById.set(id, movie);
    } catch { /* keep the card renderable even if TMDB is slow */ }
  }

  return {
    data: wrappedFor(profile, movieById),
    movies: profile.verified.map((id) => movieById.get(id)).filter((movie): movie is Movie => Boolean(movie)),
    found: true,
  };
}
