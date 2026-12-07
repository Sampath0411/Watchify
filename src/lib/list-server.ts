import 'server-only';
import { MOVIE_BY_ID } from './seed';
import { getMovie } from './tmdb';
import { createClient } from './supabase/server';
import { getDemoProfile } from './seed';
import type { Movie } from './types';

export async function getWatchlist(username: string): Promise<{ username: string; name: string; movies: Movie[]; found: boolean }> {
  const demo = getDemoProfile(username);
  let ids = demo?.watchlist ?? [];
  let name = demo?.name ?? username;
  let found = Boolean(demo);

  const client = await createClient();
  if (client) {
    try {
      const hit = await client.from('profiles').select('id, name').eq('username', username).maybeSingle();
      if (hit.data) {
        found = true;
        name = String(hit.data.name ?? username);
        const rows = await client.from('user_movies').select('tmdb_id').eq('user_id', hit.data.id).eq('status', 'watchlist');
        ids = (rows.data ?? []).map((row) => Number(row.tmdb_id));
      }
    } catch { /* fall back to the seeded list */ }
  }

  if (!found) return { username, name, movies: [], found: false };

  const movies: Movie[] = [];
  for (const id of ids) {
    const movie = MOVIE_BY_ID.get(id) ?? await getMovie(id).catch(() => null);
    if (movie) movies.push(movie);
  }
  return { username, name, movies, found: true };
}
