import { NextResponse } from 'next/server';
import { browseMovies } from '@/lib/tmdb';

export const revalidate = 3600;

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const data = await browseMovies({
    query: params.get('q') ?? undefined,
    genre: params.get('genre') ?? undefined,
    year: params.get('year') ?? undefined,
    language: params.get('language') ?? undefined,
    sort: params.get('sort') ?? undefined,
    page: Number(params.get('page') ?? 1),
  });
  return NextResponse.json(data);
}
