'use client';

import { useState } from 'react';
const posterUrl = (path: string, size: 'w342' | 'w780') =>
  `https://image.tmdb.org/t/p/${size}/${path.replace(/^\//, '')}`;

function fallbackPoster(title: string, year: number) {
  const safe = title.replace(/[<>&]/g, '').slice(0, 28);
  const words = safe.split(' ');
  const lines: string[] = [];
  let line = '';
  words.forEach((word) => {
    if ((line + ' ' + word).trim().length > 12) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`.trim();
    }
  });
  if (line) lines.push(line);
  const text = lines.map((text, i) => `<text x="24" y="${210 + i * 46}" font-family="Georgia,serif" font-size="42" fill="#ffffff">${text}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="342" height="513" viewBox="0 0 342 513"><rect width="342" height="513" fill="#0b0b0b"/><rect x="12" y="12" width="318" height="489" rx="20" fill="none" stroke="#262626"/><text x="24" y="48" font-family="monospace" font-size="15" fill="#8a8a8a">WATCHIFY / ${year}</text>${text}<line x1="24" y1="470" x2="318" y2="470" stroke="#262626"/><text x="24" y="496" font-family="monospace" font-size="13" fill="#8a8a8a">PROOF REQUIRED</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function PosterImage({
  path,
  title,
  year,
  size = 'w342',
  className = '',
  priority = false,
}: {
  path: string;
  title: string;
  year: number;
  size?: 'w342' | 'w780';
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = !path || failed ? fallbackPoster(title, year) : posterUrl(path, size);
  return (
    // Posters come from TMDB and are never rehosted.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={title ? (year ? `${title} (${year}) poster` : `${title} poster`) : 'Film poster'}
      width={size === 'w780' ? 780 : 342}
      height={size === 'w780' ? 1170 : 513}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`poster-img ${className}`}
      draggable={false}
    />
  );
}
