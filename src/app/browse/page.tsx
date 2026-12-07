import type { Metadata } from 'next';
import { BrowseClient } from '@/components/BrowseClient';
import { Footer } from '@/components/Chrome';
import { browseMovies, getBrowseGenres } from '@/lib/tmdb';
import { LANGUAGES, YEARS } from '@/lib/seed';

export const metadata: Metadata = { title: 'Browse', alternates: { canonical: '/browse' } };
export const revalidate = 3600;

export default async function BrowsePage() {
  const [initial, genres] = await Promise.all([
    browseMovies({ sort: 'popular', page: 1 }),
    getBrowseGenres(),
  ]);
  return (
    <>
      <BrowseClient initial={initial} genres={genres} years={YEARS} languages={LANGUAGES} />
      <Footer />
    </>
  );
}
