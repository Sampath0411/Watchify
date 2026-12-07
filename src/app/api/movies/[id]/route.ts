import { NextResponse } from 'next/server';
import { getMovie } from '@/lib/tmdb';

export const revalidate = 3600;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const type = new URL(request.url).searchParams.get('type') === 'tv' ? 'tv' : 'movie';
  const movie = await getMovie(Number(id), type);
  if (!movie) return NextResponse.json({ error: 'Movie not found' }, { status: 404 });
  return NextResponse.json(movie);
}
