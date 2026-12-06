import 'server-only';
import { MOVIE_BY_ID, wrappedFor, type DemoProfile } from './seed';
import { profileFor } from './profile';
import { createClient } from './supabase/server';
import type { Movie, WrappedData } from './types';

export async function getWrapped(username: string): Promise<{ data: WrappedData; movies: Movie[] }> {
  let profile: DemoProfile = profileFor(username);

  const client = await createClient();
  if (client) {
    try {
      const found = await client.from('profiles').select('*').eq('username', username).maybeSingle();
      if (found.data) {
        const row = found.data as Record<string, unknown>;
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

  return {
    data: wrappedFor(profile),
    movies: profile.verified.map((id) => MOVIE_BY_ID.get(id)).filter((movie): movie is Movie => Boolean(movie)),
  };
}
