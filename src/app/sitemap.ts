import type { MetadataRoute } from 'next';
import { MOVIES } from '@/lib/seed';

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://watchify-pink.vercel.app').replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/browse`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  const movies: MetadataRoute.Sitemap = MOVIES.map((movie) => ({
    url: `${base}/movie/${movie.id}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  return [...pages, ...movies];
}
