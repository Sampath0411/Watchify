import type { Metadata } from 'next';
import { WrappedResolver } from '@/components/WrappedResolver';
import { Footer } from '@/components/Chrome';
import { MOVIES } from '@/lib/seed';
import { trending } from '@/lib/tmdb';
import { getWrapped } from '@/lib/wrapped-server';

export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const { data, found } = await getWrapped(username);
  if (!found) {
    return { title: 'No one by that name', robots: { index: false, follow: false } };
  }
  return {
    title: `${username}'s wrapped`,
    description: `${data.verifiedCount} verified films. ${data.hours} hours. Your list. No lies.`,
    alternates: { canonical: `/w/${username}` },
    openGraph: {
      title: `${username}'s Watchify wrapped`,
      description: `${data.verifiedCount} verified films. Seen it? Prove it.`,
      images: [`/w/${username}/opengraph-image`],
    },
    twitter: { card: 'summary_large_image', images: [`/w/${username}/opengraph-image`] },
  };
}

export default async function WrappedPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const { data, movies: serverMovies, found } = await getWrapped(username);

  if (!found) {
    return (
      <>
        <WrappedResolver
          username={username}
          serverData={data}
          serverMovies={serverMovies}
          serverFound={false}
          allMovies={MOVIES}
        />
        <Footer />
      </>
    );
  }

  let extra: typeof MOVIES = [];
  try { extra = await trending(); } catch { extra = []; }
  const ids = new Set(MOVIES.map((movie) => movie.id));
  const allMovies = [...MOVIES, ...extra.filter((movie) => !ids.has(movie.id))];

  return (
    <>
      <WrappedResolver username={username} serverData={data} serverMovies={serverMovies} serverFound allMovies={allMovies} />
      <Footer />
    </>
  );
}
