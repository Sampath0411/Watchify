import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MovieDetail } from '@/components/MovieDetail';
import { Footer } from '@/components/Chrome';
import { getMovie } from '@/lib/tmdb';
import { MOVIES } from '@/lib/seed';

export const revalidate = 3600;

export async function generateMetadata({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ type?: string }> }): Promise<Metadata> {
  const { id } = await params;
  const type = (await searchParams).type === 'tv' ? 'tv' : 'movie';
  const movie = await getMovie(Number(id), type);
  return {
    title: movie?.title ?? 'Movie',
    description: movie?.overview,
    ...(movie ? { alternates: { canonical: type === 'tv' ? `/movie/${id}?type=tv` : `/movie/${id}` } } : {}),
  };
}

export default async function MoviePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ type?: string }> }) {
  const { id } = await params;
  const type = (await searchParams).type === 'tv' ? 'tv' : 'movie';
  const movie = await getMovie(Number(id), type);
  if (!movie) notFound();
  const related = MOVIES.filter((item) => item.id !== movie.id && item.genres.some((genre) => movie.genres.includes(genre))).slice(0, 8);
  return (
    <>
      <MovieDetail movie={movie} related={related} />
      <Footer />
    </>
  );
}
