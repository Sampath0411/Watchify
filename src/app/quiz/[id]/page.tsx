import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { QuizClient } from './QuizClient';
import { getMovie } from '@/lib/tmdb';

export const revalidate = 3600;
export const metadata: Metadata = { title: 'Proof quiz', robots: { index: false, follow: false } };

export default async function QuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ challenge?: string; type?: string }>;
}) {
  const { id } = await params;
  const { challenge, type } = await searchParams;
  const movie = await getMovie(Number(id), type === 'tv' ? 'tv' : 'movie');
  if (!movie) notFound();
  return <QuizClient movie={movie} owner={challenge} />;
}
