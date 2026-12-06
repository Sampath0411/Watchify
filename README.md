# Watchify

A movie tracker where "watched" has to be earned. Browse films, pass a three-question quiz to add one to Watched, then share a wrapped card and let friends challenge you on it.

Built with Next.js App Router, TypeScript, Tailwind, Framer Motion, GSAP-adjacent CSS motion, Lenis smooth scroll, Lucide icons, and TMDB data.

## Run it

```bash
npm install
cp .env.example .env.local   # add your TMDB key
npm run dev
```

Open http://localhost:3000.

The dev server is configured with your `TMDB_API_KEY` and Supabase credentials in `.env.local`. If TMDB is missing or invalid, the app falls back to a bundled 25-film catalogue with working posters. If Supabase is unreachable, the app runs in local demo mode.

## Supabase setup (one time)

1. Open the project's SQL editor and run `supabase/schema.sql`.
2. In **Authentication → Providers**, enable Google and add your OAuth client ID/secret. Enable Email for magic links.
3. In **Authentication → URL Configuration → Redirect URLs**, add `http://localhost:3000/auth/callback` and your production equivalent.
4. Sign in from `/login`. Lists, attempts, challenges and profile settings then sync to Postgres; `/w/username` is read server-side so the card works on any device and in link previews.

Until the SQL migration is run, sign-in will fail gracefully and the local demo keeps working.

## What is real and what is mocked

| Piece | Status |
|---|---|
| Movie library, search, filters, posters, cast, details | Live TMDB API, cached server-side for one hour |
| IMDb ratings | IMDb non-commercial ratings dataset, joined to TMDB IDs; 18.5k titles with 10k+ votes bundled locally |
| 1080×1920 wrapped image + link previews | Real server-side generation via `next/og` |
| Accounts, lists, favorites, attempts, challenges | Supabase Postgres + RLS when signed in; `localStorage` demo mode when not signed in |
| Questions | Server-only pools of 12 questions for 12 popular films, plus a metadata-derived fallback for the rest |
| Quiz scoring | Server-side. Questions are encrypted into expiring tokens, answers are scored on the API route, and cooldown/daily caps are checked against Postgres for signed-in users |
| Question generation / review queue | Not wired to an LLM; report button hides locally after one report in the demo |

To see the new-user flow, go to **Settings → Reset demo data**.

## Pages

- `/` — landing, poster marquee, live quiz, scroll storytelling
- `/browse` — search + genre/year/language/sort filters
- `/movie/:id` — details, status pills, cast, quiz entry
- `/quiz/:id` — the proof quiz (add `?challenge=username` for the friend flow)
- `/me` — Watched / Watchlist / Favorites with drag reordering
- `/w/:username` — wrapped card, share tools, challenge grid
- `/w/:username/image` — downloadable 1080×1920 PNG
- `/settings` — profile, privacy, timer accessibility, theme
- `/about` — story, verification rules, TMDB attribution

## Motion and accessibility

Reduced motion is respected throughout: loader, marquees, tilt, and page transitions fall back to fades or stop entirely. The quiz is keyboard-playable (1–4 to pick, Enter to confirm), and the timer can be set to 40 seconds or switched off in Settings.

## TMDB attribution

This product uses the TMDB API but is not endorsed or certified by TMDB. Posters are served from TMDB's image CDN and are never rehosted.
