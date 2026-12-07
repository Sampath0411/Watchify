import type { Metadata } from 'next';
import { ListResolver } from '@/components/ListResolver';
import { Footer } from '@/components/Chrome';
import { getWatchlist } from '@/lib/list-server';

export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const list = await getWatchlist(username);
  if (!list.found) {
    return { title: 'No one by that name', robots: { index: false, follow: false } };
  }
  return {
    title: `${username}'s watchlist`,
    description: `${list.movies.length} films on ${list.name}'s watchlist.`,
    alternates: { canonical: `/l/${username}` },
  };
}

export default async function WatchlistPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const list = await getWatchlist(username);
  return (
    <>
      <ListResolver
        username={list.username}
        serverName={list.name}
        serverMovies={list.movies}
        serverFound={list.found}
      />
      <Footer />
    </>
  );
}
