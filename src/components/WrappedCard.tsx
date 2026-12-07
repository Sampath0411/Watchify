'use client';

import { useEffect, useState } from 'react';
import type { WrappedData } from '@/lib/types';
import { PosterImage } from './PosterImage';

function Count({ value, delay = 0 }: { value: number; delay?: number }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, (now - start) / 900);
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    setDisplay(0);
    const timer = window.setTimeout(() => { frame = requestAnimationFrame(tick); }, delay);
    const fallback = window.setTimeout(() => setDisplay(value), 1400);
    return () => { window.clearTimeout(timer); window.clearTimeout(fallback); cancelAnimationFrame(frame); };
  }, [value, delay]);
  return <>{display}</>;
}

export function WrappedCard({ data }: { data: WrappedData }) {
  const posters = (data.posterDetails?.length ? data.posterDetails : data.posters.map((path) => ({ path, title: '', year: 0 }))).filter((poster) => poster.path);
  const rotations = [-12, -4, 4, 12];

  return (
    <div className="grain relative aspect-[9/16] w-full overflow-hidden bg-black text-white" style={{ containerType: 'inline-size', borderRadius: '10cqw' }}>
      <div aria-hidden="true" className="absolute -left-[22%] top-[14%] h-[52%] w-[85%] rounded-full bg-white/[0.13] blur-3xl" />
      <div aria-hidden="true" className="absolute -right-[25%] bottom-[6%] h-[48%] w-[80%] rounded-full bg-white/[0.09] blur-3xl" />
      <div className="wrapped-rise absolute left-[3%] top-[4%] z-10">
        <p className="font-display leading-[0.72] tracking-[-0.06em]" style={{ fontSize: '40cqw' }}>
          <Count value={data.verifiedCount} delay={150} />
        </p>
        <p className="mt-[2cqw] font-mono uppercase tracking-[0.18em] text-white/50" style={{ fontSize: '3.2cqw' }}>verified films</p>
      </div>

      <p className="absolute right-[6%] top-[7%] z-10 font-mono uppercase tracking-[0.16em] text-white/50" style={{ fontSize: '3cqw' }}>
        20{new Date().getFullYear().toString().slice(-2)} · watchify
      </p>

      <div className="absolute left-1/2 top-[38%] z-[5] h-[40%] w-[80%] -translate-x-1/2 -translate-y-1/2">
        {posters.map((poster, index) => (
          <div
            key={`${poster.path}-${index}`}
            className="absolute top-1/2 w-[36%]"
            style={{
              zIndex: index + 1,
              left: `${50 + (index - 1.5) * 3}%`,
              transform: `translate(-50%, -50%) rotate(${rotations[index] ?? 0}deg)`,
            }}
          >
            <div className="wrapped-deal" style={{ animationDelay: `${0.4 + index * 0.14}s` }}>
              <div className="aspect-[2/3] overflow-hidden rounded-[7cqw] border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                <PosterImage path={poster.path} title={poster.title} year={poster.year} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="wrapped-stats absolute bottom-[12%] left-[7%] right-[7%] z-10 rounded-[7cqw] border border-white/15 bg-white/[0.08] p-[5cqw] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl">
        <div className="grid grid-cols-2 gap-y-[3cqw]">
          <Stat label="Top genre" value={data.topGenre} />
          <Stat label="Top decade" value={data.topDecade} />
          <Stat label="Hours watched" value={`${data.hours}h`} />
          <Stat label="Longest streak" value={`${data.longestStreak} days`} />
        </div>
        <div className="mt-[5cqw]">
          <p className="font-mono uppercase tracking-[0.16em] text-white/50" style={{ fontSize: '2.8cqw' }}>Favorite film</p>
          <p className="mt-[1cqw] font-display italic leading-tight tracking-[-0.03em]" style={{ fontSize: '8cqw' }}>{data.favoriteTitle}</p>
          {data.favoriteRating && (
            <p className="mt-[1cqw] font-mono text-white/60" style={{ fontSize: '2.8cqw' }}>IMDb {data.favoriteRating.toFixed(1)} / 10</p>
          )}
        </div>
        <p className="mt-[3cqw] font-mono text-white/50" style={{ fontSize: '2.6cqw' }}>Rarest watch: {data.rarestTitle}</p>
      </div>

      <div className="absolute bottom-[5%] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-pill border border-white/30 bg-white/[0.14] px-[7cqw] py-[2cqw] font-mono uppercase tracking-[0.14em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl" style={{ fontSize: '3cqw' }}>
        /{data.username}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono uppercase tracking-[0.14em] text-white/45" style={{ fontSize: '2.6cqw' }}>{label}</p>
      <p className="mt-[0.8cqw] font-display leading-none tracking-[-0.02em]" style={{ fontSize: '6.2cqw' }}>{value}</p>
    </div>
  );
}
