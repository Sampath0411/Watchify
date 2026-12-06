import { ImageResponse } from 'next/og';
import { getWrapped } from '@/lib/wrapped-server';
import { ogSize, wrappedOG } from '@/lib/wrapped-og';

export const runtime = 'nodejs';
export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'Watchify wrapped card';

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const { data } = await getWrapped(username);
  return new ImageResponse(wrappedOG(data, false), { ...size });
}
