'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Movie, MovieStatus, Profile, PublicChallenge, QuizAttempt, UserMovie, WrappedData } from './types';
import { DEMO_PROFILES, MOVIE_BY_ID, wrappedFor, type DemoProfile } from './seed';
import { supabase } from './supabase/client';

const STORAGE_KEY = 'watchify:v1';

const demo = DEMO_PROFILES[0];

function initialMovies(): Record<number, UserMovie> {
  const state: Record<number, UserMovie> = {};
  demo.verified.forEach((tmdbId, index) => {
    state[tmdbId] = {
      tmdbId,
      status: 'watched',
      verifiedAt: new Date(Date.now() - (index + 1) * 86400000).toISOString(),
      isFavorite: demo.favorites.includes(tmdbId),
      favoriteRank: demo.favorites.indexOf(tmdbId) >= 0 ? demo.favorites.indexOf(tmdbId) + 1 : undefined,
    };
  });
  demo.watchlist.forEach((tmdbId) => {
    state[tmdbId] = { tmdbId, status: 'watchlist' };
  });
  return state;
}

export interface StoreState {
  profile: Profile;
  userMovies: Record<number, UserMovie>;
  attempts: QuizAttempt[];
  challenges: PublicChallenge[];
  reports: string[];
}

const DEFAULT_STATE: StoreState = {
  profile: {
    username: demo.username,
    name: demo.name,
    bio: demo.bio,
    avatar: demo.avatar,
    isPrivate: false,
    extendedTimer: false,
    timerDisabled: false,
    theme: 'dark',
  },
  userMovies: initialMovies(),
  attempts: [],
  challenges: [],
  reports: [],
};

function read(): StoreState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    return {
      profile: { ...DEFAULT_STATE.profile, ...parsed.profile },
      userMovies: parsed.userMovies ?? DEFAULT_STATE.userMovies,
      attempts: parsed.attempts ?? [],
      challenges: parsed.challenges ?? [],
      reports: parsed.reports ?? [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface StoreContextValue extends StoreState {
  hydrated: boolean;
  user: User | null;
  authReady: boolean;
  signOut: () => Promise<void>;
  setStatus: (tmdbId: number, status: MovieStatus) => void;
  markVerified: (tmdbId: number) => void;
  toggleFavorite: (tmdbId: number) => void;
  reorderFavorites: (orderedIds: number[]) => void;
  recordAttempt: (attempt: QuizAttempt) => void;
  addChallenge: (challenge: PublicChallenge) => void;
  reportQuestion: (questionId: string) => void;
  updateProfile: (updates: Partial<Profile>) => void;
  lastAttemptFor: (tmdbId: number) => QuizAttempt | undefined;
  reset: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

type Row = Record<string, unknown>;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const synced = useRef<string>(JSON.stringify(DEFAULT_STATE));
  const skipSync = useRef(true);

  const loadRemote = useCallback(async (current: User) => {
    if (!supabase) return;
    setRemoteLoading(true);
    try {
      const [profileRes, moviesRes, attemptsRes, challengesRes, reportsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', current.id).maybeSingle(),
        supabase.from('user_movies').select('*').eq('user_id', current.id),
        supabase.from('quiz_attempts').select('*').eq('user_id', current.id).order('created_at', { ascending: false }).limit(200),
        supabase.from('challenges').select('*').or(`owner_id.eq.${current.id},challenger_id.eq.${current.id}`).order('created_at', { ascending: false }).limit(100),
        supabase.from('question_reports').select('question_id').eq('user_id', current.id),
      ]);
      if (profileRes.error) throw profileRes.error;

      const pr = (profileRes.data ?? {}) as Row;
      const profile: Profile = {
        username: String(pr.username ?? current.email?.split('@')[0] ?? 'movie'),
        name: String(pr.name ?? current.user_metadata?.full_name ?? current.email?.split('@')[0] ?? 'Movie fan'),
        bio: String(pr.bio ?? ''),
        avatar: String(pr.avatar_url ?? ''),
        isPrivate: Boolean(pr.is_private ?? false),
        extendedTimer: Boolean(pr.extended_timer ?? false),
        timerDisabled: Boolean(pr.timer_disabled ?? false),
        theme: (pr.theme === 'light' ? 'light' : 'dark') as Profile['theme'],
      };

      const userMovies: Record<number, UserMovie> = {};
      ((moviesRes.data ?? []) as Row[]).forEach((row) => {
        const tmdbId = Number(row.tmdb_id);
        userMovies[tmdbId] = {
          tmdbId,
          status: row.status === 'watched' ? 'watched' : 'watchlist',
          verifiedAt: row.verified_at ? String(row.verified_at) : undefined,
          isFavorite: Boolean(row.is_favorite),
          favoriteRank: row.favorite_rank == null ? undefined : Number(row.favorite_rank),
        };
      });

      const attempts: QuizAttempt[] = ((attemptsRes.data ?? []) as Row[]).map((row) => ({
        id: String(row.id),
        tmdbId: Number(row.tmdb_id),
        questionIds: (row.question_ids as string[]) ?? [],
        score: Number(row.score ?? 0),
        passed: Boolean(row.passed),
        createdAt: String(row.created_at ?? new Date().toISOString()),
      }));

      const ids = new Set<string>();
      ((challengesRes.data ?? []) as Row[]).forEach((row) => {
        if (row.owner_id) ids.add(String(row.owner_id));
        if (row.challenger_id) ids.add(String(row.challenger_id));
      });
      const names = new Map<string, string>();
      if (ids.size) {
        const profiles = await supabase.from('profiles').select('id, username').in('id', [...ids]);
        ((profiles.data ?? []) as Row[]).forEach((row) => names.set(String(row.id), String(row.username)));
      }
      const challenges: PublicChallenge[] = ((challengesRes.data ?? []) as Row[]).map((row) => ({
        id: String(row.id),
        owner: names.get(String(row.owner_id)) ?? 'friend',
        challenger: names.get(String(row.challenger_id)) ?? 'someone',
        tmdbId: Number(row.tmdb_id),
        passed: Boolean(row.passed),
        createdAt: String(row.created_at ?? new Date().toISOString()),
      }));

      const reports = ((reportsRes.data ?? []) as Row[]).map((row) => String(row.question_id));

      const next: StoreState = { profile, userMovies, attempts, challenges, reports };
      synced.current = JSON.stringify(next);
      skipSync.current = true;
      setState(next);
    } catch {
      // Network or schema not ready — keep the local demo state.
    } finally {
      setRemoteLoading(false);
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setState(read());
      setHydrated(true);
      setAuthReady(true);
      return;
    }
    let mounted = true;
    const timeout = new Promise<{ data: { user: null } }>((resolve) => window.setTimeout(() => resolve({ data: { user: null } }), 2500));
    Promise.race([supabase.auth.getUser(), timeout]).then(({ data }) => {
      if (!mounted) return;
      const current = data.user ?? null;
      setUser(current);
      setAuthReady(true);
      if (current) void loadRemote(current);
      else { setState(read()); setHydrated(true); }
    }).catch(() => {
      if (!mounted) return;
      setAuthReady(true);
      setState(read());
      setHydrated(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const current = session?.user ?? null;
      setUser(current);
      setAuthReady(true);
      if (current) void loadRemote(current);
      else { setState(read()); setHydrated(true); }
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, [loadRemote]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* private browsing */ }
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.profile.theme;
  }, [state.profile.theme]);

  useEffect(() => {
    if (!supabase || !user || !authReady || remoteLoading || !hydrated) return;
    const client = supabase;
    if (skipSync.current) { skipSync.current = false; return; }
    const serialized = JSON.stringify(state);
    if (serialized === synced.current) return;
    const timer = window.setTimeout(async () => {
      const previous = JSON.parse(synced.current || '{}') as Partial<StoreState>;
      try {
        await client.from('profiles').upsert({
          id: user.id,
          username: state.profile.username,
          name: state.profile.name,
          bio: state.profile.bio,
          avatar_url: state.profile.avatar,
          is_private: state.profile.isPrivate,
          extended_timer: state.profile.extendedTimer,
          timer_disabled: state.profile.timerDisabled,
          theme: state.profile.theme,
        });

        const before = previous.userMovies ?? {};
        const removed = Object.keys(before).map(Number).filter((id) => !state.userMovies[id]);
        if (removed.length) await client.from('user_movies').delete().eq('user_id', user.id).in('tmdb_id', removed);
        const rows = Object.values(state.userMovies).map((item) => ({
          user_id: user.id,
          tmdb_id: item.tmdbId,
          status: item.status,
          verified_at: item.verifiedAt ?? null,
          is_favorite: Boolean(item.isFavorite),
          favorite_rank: item.favoriteRank ?? null,
          updated_at: new Date().toISOString(),
        }));
        if (rows.length) await client.from('user_movies').upsert(rows);

        const attemptIds = new Set((previous.attempts ?? []).map((attempt) => attempt.id));
        const newAttempts = state.attempts.filter((attempt) => !attemptIds.has(attempt.id));
        if (newAttempts.length) {
          await client.from('quiz_attempts').insert(newAttempts.map((attempt) => ({
            id: attempt.id,
            user_id: user.id,
            tmdb_id: attempt.tmdbId,
            question_ids: attempt.questionIds,
            score: attempt.score,
            passed: attempt.passed,
            created_at: attempt.createdAt,
          })));
        }

        const challengeIds = new Set((previous.challenges ?? []).map((challenge) => challenge.id));
        const newChallenges = state.challenges.filter((challenge) => !challengeIds.has(challenge.id));
        if (newChallenges.length) {
          const owners = [...new Set(newChallenges.map((challenge) => challenge.owner))];
          const ownerRows = await client.from('profiles').select('id, username').in('username', owners);
          const ownerIds = new Map(((ownerRows.data ?? []) as Row[]).map((row) => [String(row.username), String(row.id)]));
          const insertable = newChallenges
            .filter((challenge) => ownerIds.has(challenge.owner))
            .map((challenge) => ({
              id: challenge.id,
              owner_id: ownerIds.get(challenge.owner),
              challenger_id: user.id,
              tmdb_id: challenge.tmdbId,
              passed: challenge.passed,
              created_at: challenge.createdAt,
            }));
          if (insertable.length) await client.from('challenges').insert(insertable);
        }

        const reported = new Set(previous.reports ?? []);
        const newReports = state.reports.filter((id) => !reported.has(id));
        if (newReports.length) {
          await client.from('question_reports').upsert(newReports.map((questionId) => ({
            question_id: questionId,
            user_id: user.id,
          })));
        }
        synced.current = serialized;
      } catch { /* offline: local state still works */ }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [state, user, authReady, remoteLoading, hydrated]);

  const setStatus = useCallback((tmdbId: number, status: MovieStatus) => {
    setState((prev) => {
      const next = { ...prev.userMovies };
      if (status === 'none') delete next[tmdbId];
      else next[tmdbId] = { ...next[tmdbId], tmdbId, status, verifiedAt: status === 'watched' ? next[tmdbId]?.verifiedAt ?? new Date().toISOString() : undefined };
      return { ...prev, userMovies: next };
    });
  }, []);

  const markVerified = useCallback((tmdbId: number) => {
    setState((prev) => ({
      ...prev,
      userMovies: { ...prev.userMovies, [tmdbId]: { ...prev.userMovies[tmdbId], tmdbId, status: 'watched', verifiedAt: new Date().toISOString() } },
    }));
  }, []);

  const toggleFavorite = useCallback((tmdbId: number) => {
    setState((prev) => {
      const entry = prev.userMovies[tmdbId];
      if (!entry || entry.status !== 'watched') return prev;
      const favorites = Object.values(prev.userMovies)
        .filter((item) => item.isFavorite && item.tmdbId !== tmdbId)
        .sort((a, b) => (a.favoriteRank ?? 99) - (b.favoriteRank ?? 99))
        .map((item) => item.tmdbId);
      if (!entry.isFavorite && favorites.length >= 20) return prev;
      const nextFavorites = entry.isFavorite ? favorites : [...favorites, tmdbId];
      const next = { ...prev.userMovies };
      Object.keys(next).forEach((key) => {
        const item = next[Number(key)];
        const rank = nextFavorites.indexOf(item.tmdbId);
        next[Number(key)] = { ...item, isFavorite: rank >= 0, favoriteRank: rank >= 0 ? rank + 1 : undefined };
      });
      return { ...prev, userMovies: next };
    });
  }, []);

  const reorderFavorites = useCallback((orderedIds: number[]) => {
    setState((prev) => {
      const next = { ...prev.userMovies };
      orderedIds.forEach((tmdbId, index) => {
        if (next[tmdbId]) next[tmdbId] = { ...next[tmdbId], favoriteRank: index + 1, isFavorite: true };
      });
      return { ...prev, userMovies: next };
    });
  }, []);

  const recordAttempt = useCallback((attempt: QuizAttempt) => {
    setState((prev) => ({ ...prev, attempts: [attempt, ...prev.attempts].slice(0, 200) }));
  }, []);

  const addChallenge = useCallback((challenge: PublicChallenge) => {
    setState((prev) => ({ ...prev, challenges: [challenge, ...prev.challenges].slice(0, 100) }));
  }, []);

  const reportQuestion = useCallback((questionId: string) => {
    setState((prev) => ({ ...prev, reports: prev.reports.includes(questionId) ? prev.reports : [...prev.reports, questionId] }));
  }, []);

  const updateProfile = useCallback((updates: Partial<Profile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...updates } }));
  }, []);

  const reset = useCallback(() => {
    setState({ ...DEFAULT_STATE, userMovies: initialMovies() });
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setState(read());
  }, []);

  const lastAttemptFor = useCallback((tmdbId: number) => state.attempts.find((attempt) => attempt.tmdbId === tmdbId), [state.attempts]);

  const value = useMemo<StoreContextValue>(() => ({
    ...state, hydrated, user, authReady, signOut,
    setStatus, markVerified, toggleFavorite, reorderFavorites, recordAttempt,
    addChallenge, reportQuestion, updateProfile, lastAttemptFor, reset,
  }), [state, hydrated, user, authReady, signOut, setStatus, markVerified, toggleFavorite, reorderFavorites, recordAttempt, addChallenge, reportQuestion, updateProfile, lastAttemptFor, reset]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreProvider');
  return context;
}

export function useWrapped(): WrappedData {
  const { profile, userMovies } = useStore();
  const watchedIds = useMemo(() => Object.values(userMovies)
    .filter((item) => item.status === 'watched')
    .sort((a, b) => (a.verifiedAt ?? '').localeCompare(b.verifiedAt ?? ''))
    .map((item) => item.tmdbId), [userMovies]);
  const [extraMovies, setExtraMovies] = useState<Record<number, Movie>>({});

  useEffect(() => {
    let cancelled = false;
    watchedIds.forEach((id) => {
      if (MOVIE_BY_ID.has(id) || extraMovies[id]) return;
      fetch(`/api/movies/${id}`)
        .then((response) => response.ok ? response.json() : null)
        .then((movie: Movie | null) => {
          if (movie && !cancelled) setExtraMovies((prev) => prev[id] ? prev : { ...prev, [id]: movie });
        })
        .catch(() => undefined);
    });
    return () => { cancelled = true; };
  }, [watchedIds, extraMovies]);

  return useMemo(() => {
    const map = new Map<number, Movie>(MOVIE_BY_ID);
    Object.entries(extraMovies).forEach(([id, movie]) => map.set(Number(id), movie));
    const favorites = Object.values(userMovies)
      .filter((item) => item.isFavorite)
      .sort((a, b) => (a.favoriteRank ?? 99) - (b.favoriteRank ?? 99))
      .map((item) => item.tmdbId);
    const demoProfile: DemoProfile = { ...demo, username: profile.username, name: profile.name, verified: watchedIds, favorites };
    return wrappedFor(demoProfile, map);
  }, [profile, userMovies, watchedIds, extraMovies]);
}

export function statusFor(userMovies: Record<number, UserMovie>, tmdbId: number): MovieStatus {
  return userMovies[tmdbId]?.status ?? 'none';
}
