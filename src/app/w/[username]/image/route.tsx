import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getWrapped } from '@/lib/wrapped-server';
import { cardSize, wrappedOG } from '@/lib/wrapped-og';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const { data, found } = await getWrapped(username);
  if (!found) return new Response('Not found', { status: 404 });
  const [regular, italic] = await Promise.all([
    readFile(join(process.cwd(), 'public/fonts/instrument-serif-regular.woff2')),
    readFile(join(process.cwd(), 'public/fonts/instrument-serif-italic.woff2')),
  ]);
  return new ImageResponse(wrappedOG(data, true), {
    ...cardSize,
    fonts: [
      { name: 'Instrument Serif', data: regular, style: 'normal', weight: 400 },
      { name: 'Instrument Serif', data: italic, style: 'italic', weight: 400 },
    ],
  });
}
