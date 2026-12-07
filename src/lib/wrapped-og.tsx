import type { WrappedData } from './types';
import { posterUrl } from './seed';

const MUTED = '#8A8A8A';

export function wrappedOG(data: WrappedData, tall = false) {
  const posters = data.posters.filter(Boolean).slice(0, 4);

  // Tall story export mirrors the on-screen WrappedCard preview layout 1:1 (1080×1920).
  if (tall) {
    const serif = 'Instrument Serif';
    const stat = (label: string, value: string) => (
      <div key={label} style={{ display: 'flex', flexDirection: 'column', width: '45%' }}>
        <div style={{ display: 'flex', fontSize: 28, letterSpacing: 4, color: 'rgba(255,255,255,0.45)', marginBottom: 9 }}>{label.toUpperCase()}</div>
        <div style={{ display: 'flex', fontFamily: serif, fontSize: 67, lineHeight: 1 }}>{value}</div>
      </div>
    );
    return (
      <div style={{ position: 'relative', display: 'flex', width: '100%', height: '100%', backgroundColor: '#000000', color: '#FFFFFF' }}>
        <div style={{ position: 'absolute', left: -260, top: 230, width: 760, height: 760, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.045)' }} />
        <div style={{ position: 'absolute', left: -130, top: 360, width: 520, height: 520, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', left: 640, bottom: 60, width: 720, height: 720, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.04)' }} />

        <div style={{ position: 'absolute', left: 32, top: 77, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontFamily: serif, fontSize: 432, lineHeight: 0.72, letterSpacing: -26 }}>{String(data.verifiedCount)}</div>
          <div style={{ display: 'flex', fontSize: 35, letterSpacing: 6, marginTop: 22, color: 'rgba(255,255,255,0.5)' }}>VERIFIED FILMS</div>
        </div>
        <div style={{ position: 'absolute', right: 64, top: 134, display: 'flex', fontSize: 32, letterSpacing: 5, color: 'rgba(255,255,255,0.5)' }}>
          {`20${new Date().getFullYear().toString().slice(-2)} · WATCHIFY`}
        </div>

        {posters.map((path, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={path + index}
            src={posterUrl(path, 'w342')}
            alt=""
            width={311}
            height={467}
            style={{
              position: 'absolute',
              left: 384 + (index - 1.5) * 32,
              top: 497,
              width: 311,
              height: 467,
              objectFit: 'cover',
              borderRadius: 76,
              transform: `rotate(${[-12, -4, 4, 12][index] ?? 0}deg)`,
              border: '2px solid rgba(255,255,255,0.25)',
            }}
          />
        ))}

        <div style={{ position: 'absolute', left: 76, bottom: 230, width: 928, display: 'flex', flexDirection: 'column', backgroundColor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 76, padding: 54 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            {stat('Top genre', data.topGenre)}
            {stat('Top decade', data.topDecade)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
            {stat('Hours watched', `${data.hours}h`)}
            {stat('Longest streak', `${data.longestStreak} days`)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 54 }}>
            <div style={{ display: 'flex', fontSize: 28, letterSpacing: 5, color: 'rgba(255,255,255,0.5)' }}>FAVORITE FILM</div>
            <div style={{ display: 'flex', fontFamily: serif, fontStyle: 'italic', fontSize: 86, lineHeight: 1.05, letterSpacing: -3, marginTop: 11 }}>{data.favoriteTitle}</div>
            {data.favoriteRating ? <div style={{ display: 'flex', fontSize: 30, color: 'rgba(255,255,255,0.6)', marginTop: 11 }}>IMDb {data.favoriteRating.toFixed(1)} / 10</div> : null}
          </div>
          <div style={{ display: 'flex', fontSize: 28, color: 'rgba(255,255,255,0.5)', marginTop: 32 }}>{`Rarest watch: ${data.rarestTitle}`}</div>
        </div>

        <div style={{ position: 'absolute', left: 0, bottom: 96, width: 1080, display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'flex', paddingTop: 21, paddingBottom: 21, paddingLeft: 76, paddingRight: 76, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.30)', fontSize: 32, letterSpacing: 4 }}>
            {`/${data.username}`.toUpperCase()}
          </div>
        </div>
      </div>
    );
  }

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
