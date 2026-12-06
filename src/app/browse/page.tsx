import type { Metadata } from 'next';
import { BrowseClient } from '@/components/BrowseClient';
import { Footer } from '@/components/Chrome';
import { browseMovies, FALLBACK_GENRES } from '@/lib/tmdb';
import { GENRES, LANGUAGES, YEARS } from '@/lib/seed';

export const metadata: Metadata = { title: 'Browse' };
export const revalidate = 3600;

export default async function BrowsePage() {
  const initial = await browseMovies({ sort: 'popular', page: 1 });
  return (
    <>
      <BrowseClient initial={initial} genres={GENRES.length ? GENRES : FALLBACK_GENRES} years={YEARS} languages={LANGUAGES} />
      <Footer />
    </>
  );
}
