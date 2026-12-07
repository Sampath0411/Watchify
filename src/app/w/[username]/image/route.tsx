import { ImageResponse } from 'next/og';
import { getWrapped } from '@/lib/wrapped-server';
import { cardSize, wrappedOG } from '@/lib/wrapped-og';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const { data, found } = await getWrapped(username);
  if (!found) return new Response('Not found', { status: 404 });
  return new ImageResponse(wrappedOG(data, true), { ...cardSize });
}
