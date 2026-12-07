import type { Metadata } from 'next';
import { MeClient } from '@/components/MeClient';
import { Footer } from '@/components/Chrome';
import { MOVIES } from '@/lib/seed';
import { trending } from '@/lib/tmdb';

export const metadata: Metadata = { title: 'My lists', robots: { index: false, follow: false } };
export const revalidate = 3600;

export default async function MePage() {
  let extra: typeof MOVIES = [];
  try {
    extra = await trending();
  } catch {
    extra = [];
  }
  const ids = new Set(MOVIES.map((movie) => movie.id));
  const allMovies = [...MOVIES, ...extra.filter((movie) => !ids.has(movie.id))];
  return (
    <>
      <MeClient allMovies={allMovies} />
      <Footer />
    </>
  );
}
