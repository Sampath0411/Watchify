import { Star } from '@keyline-icons/react';
import type { Movie } from '@/lib/types';
import { formatVotes, imdbUrl } from '@/lib/imdb-format';

export function ImdbBadge({
  movie,
  compact = false,
  inverted = false,
}: {
  movie: Pick<Movie, 'imdbId' | 'imdbRating' | 'imdbVotes' | 'title'>;
  compact?: boolean;
  inverted?: boolean;
}) {
  if (!movie.imdbRating || !movie.imdbId) return null;
  return (
    <a
      href={imdbUrl(movie.imdbId)}
      target="_blank"
      rel="noreferrer"
      title={`IMDb · ${formatVotes(movie.imdbVotes ?? 0)} votes`}
      onClick={(event) => event.stopPropagation()}
      className={`inline-flex items-center gap-1.5 rounded-pill border font-mono tracking-tight transition-colors ${
        inverted ? 'border-black/25 text-black hover:bg-black/10' : 'border-border text-text hover:bg-white/10'
      } ${compact ? 'px-2.5 py-1 text-[10px]' : 'px-4 py-2 text-[12px]'}`}
      data-cursor="IMDb"
    >
      <Star size={compact ? 10 : 12} strokeWidth={0} fill="currentColor" />
      <span className="font-semibold">{movie.imdbRating.toFixed(1)}</span>
      <span className={inverted ? 'opacity-60' : 'text-grey-500'}>IMDb</span>
    </a>
  );
}
