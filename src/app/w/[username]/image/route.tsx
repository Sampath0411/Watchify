import { ImageResponse } from 'next/og';
import { getWrapped } from '@/lib/wrapped-server';
import { cardSize, wrappedOG } from '@/lib/wrapped-og';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const { data } = await getWrapped(username);
  return new ImageResponse(wrappedOG(data, true), { ...cardSize });
}
