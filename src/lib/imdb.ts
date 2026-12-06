import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import idsData from './imdb-ids.json';

const ids = idsData as Record<string, string>;

let cache: Record<string, number[]> | null = null;

function ratings(): Record<string, number[]> {
  if (cache) return cache;
  try {
    const file = path.join(process.cwd(), 'data', 'imdb-ratings.json');
    const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    cache = JSON.parse(raw) as Record<string, number[]>;
  } catch {
    cache = {};
  }
  return cache;
}

export function imdbRating(imdbId?: string): { rating: number; votes: number } | null {
  if (!imdbId) return null;
  const entry = ratings()[imdbId];
  if (!entry || entry.length < 2) return null;
  return { rating: entry[0], votes: entry[1] };
}

export function imdbForTmdb(tmdbId: number) {
  const imdbId = ids[String(tmdbId)];
  const info = imdbRating(imdbId);
  return { imdbId, rating: info?.rating, votes: info?.votes };
}
