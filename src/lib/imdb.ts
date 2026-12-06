import 'server-only';
import ratingsData from '../../data/imdb-ratings.json';
import idsData from './imdb-ids.json';

const ratings = ratingsData as Record<string, number[]>;
const ids = idsData as Record<string, string>;

export function imdbRating(imdbId?: string): { rating: number; votes: number } | null {
  if (!imdbId) return null;
  const entry = ratings[imdbId];
  if (!entry || entry.length < 2) return null;
  return { rating: entry[0], votes: entry[1] };
}

export function imdbForTmdb(tmdbId: number) {
  const imdbId = ids[String(tmdbId)];
  const info = imdbRating(imdbId);
  return { imdbId, rating: info?.rating, votes: info?.votes };
}
