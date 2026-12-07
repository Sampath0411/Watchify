import type { WrappedData } from './types';
import { posterUrl } from './seed';

const MUTED = '#8A8A8A';

export function wrappedOG(data: WrappedData, tall = false) {
  const posters = data.posters.filter(Boolean).slice(0, 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', backgroundColor: '#000000', color: '#FFFFFF', padding: tall ? 80 : 56 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: tall ? 300 : 150, lineHeight: 0.8, letterSpacing: -12, marginLeft: -14 }}>{String(data.verifiedCount)}</div>
          <div style={{ display: 'flex', fontSize: tall ? 28 : 16, color: MUTED, letterSpacing: 4, marginTop: 12 }}>VERIFIED FILMS</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'right', fontSize: tall ? 24 : 14, color: MUTED, letterSpacing: 3 }}>
          <div style={{ display: 'flex' }}>WATCHIFY</div>
          <div style={{ display: 'flex', marginTop: 8 }}>/{data.username}</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: tall ? 14 : 10, ...(tall ? { transform: 'rotate(-4deg)' } : {}) }}>
        {posters.map((path, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={path + index}
            src={posterUrl(path, 'w342')}
            alt=""
            width={tall ? 230 : 150}
            height={tall ? 345 : 225}
            style={{
              width: tall ? 230 : 150,
              height: tall ? 345 : 225,
              objectFit: 'cover',
              borderRadius: tall ? 30 : 18,
              transform: `rotate(${[-10, -3, 4, 11][index] ?? 0}deg)`,
              border: '2px solid rgba(255,255,255,0.28)',
            }}
          />
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: tall ? 26 : 14, backgroundColor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: tall ? 36 : 24, padding: tall ? 36 : 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: tall ? 28 : 17, color: MUTED }}>
          <div style={{ display: 'flex' }}>TOP GENRE · {data.topGenre}</div>
          <div style={{ display: 'flex' }}>TOP DECADE · {data.topDecade}</div>
          <div style={{ display: 'flex' }}>HOURS · {data.hours}h</div>
          {tall ? <div style={{ display: 'flex' }}>STREAK · {data.longestStreak}d</div> : null}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: tall ? 22 : 13, color: MUTED, letterSpacing: 3 }}>FAVORITE FILM</div>
            <div style={{ display: 'flex', fontSize: tall ? 62 : 36, fontStyle: 'italic', letterSpacing: -2, marginTop: 8 }}>{data.favoriteTitle}</div>
            {data.favoriteRating ? <div style={{ display: 'flex', fontSize: tall ? 22 : 13, color: MUTED, marginTop: 6 }}>IMDb {data.favoriteRating.toFixed(1)} / 10</div> : null}
          </div>
          <div style={{ display: 'flex', fontSize: tall ? 22 : 14, color: MUTED }}>Rarest: {data.rarestTitle}</div>
        </div>
      </div>
    </div>
  );
}

export const ogSize = { width: 1200, height: 630 };
export const cardSize = { width: 1080, height: 1920 };
