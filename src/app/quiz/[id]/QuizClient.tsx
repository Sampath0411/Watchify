'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock3, ShieldAlert } from '@keyline-icons/react';
import { detailPath, quizPath, type Movie } from '@/lib/types';
import { QuizEngine, type LiveQuestion } from '@/components/QuizEngine';
import { useStore } from '@/lib/store';
import { PosterImage } from '@/components/PosterImage';
import { TransitionLink, useNavigate } from '@/components/Transition';

const COOLDOWN = 6 * 60 * 60 * 1000;

function pad(value: number) { return String(value).padStart(2, '0'); }

function CooldownGate({ until, movie }: { until: number; movie: Movie }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);
  const remaining = Math.max(0, until - now);
  const label = `${pad(Math.floor(remaining / 3600000))}:${pad(Math.floor((remaining % 3600000) / 60000))}:${pad(Math.floor((remaining % 60000) / 1000))}`;

  return (
    <div className="mx-auto flex min-h-[80dvh] max-w-md flex-col items-center justify-center px-5 text-center">
      <div className="aspect-[2/3] w-40 rotate-[-4deg] overflow-hidden rounded-md">
        <PosterImage path={movie.poster} title={movie.title} year={movie.year} />
      </div>
      <ShieldAlert size={24} strokeWidth={1.5} className="mt-10 text-grey-500" />
      <h1 className="mt-5 font-display text-5xl leading-none tracking-[-0.04em]">Nope.</h1>
      <p className="mt-4 text-grey-300">You missed the quiz for {movie.title}. Come back when the clock runs out — the next attempt gets fresh questions.</p>
      <div className="mt-7 flex items-center gap-2 rounded-pill border border-border px-6 py-3 font-mono text-lg">
        <Clock3 size={17} strokeWidth={1.5} /> {label}
      </div>
      <TransitionLink href={detailPath(movie)} className="pill mt-8">Back to the movie</TransitionLink>
    </div>
  );
}

export function QuizClient({ movie, owner }: { movie: Movie; owner?: string }) {
  const { lastAttemptFor, attempts, userMovies, hydrated, user } = useStore();
  const navigate = useNavigate();
  const [started, setStarted] = useState(false);
  const [session, setSession] = useState<{ attemptId: string; questions: LiveQuestion[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [beginError, setBeginError] = useState('');
  // A pass marks the film verified, which would swap the score screen away mid-read.
  const [finishedHere, setFinishedHere] = useState(false);
  // "Already proved" is not a dead end: a re-run is allowed any time.
  const [rerun, setRerun] = useState(false);
  const last = lastAttemptFor(movie.id);
  const failedAt = last && !last.passed ? new Date(last.createdAt).getTime() : 0;
  const cooldownUntil = failedAt ? failedAt + COOLDOWN : 0;
  const onCooldown = cooldownUntil > Date.now();
  const today = new Date().toDateString();
  const attemptsToday = attempts.filter((attempt) => new Date(attempt.createdAt).toDateString() === today).length;
  const capped = attemptsToday >= 30 && userMovies[movie.id]?.status !== 'watched';
  const verified = userMovies[movie.id]?.status === 'watched' && Boolean(userMovies[movie.id]?.verifiedAt);

  const begin = async () => {
    if (!user) return;
    setLoading(true);
    setBeginError('');
    try {
      const params = new URLSearchParams({ exclude: (last?.questionIds ?? []).join(',') });
      if (movie.mediaType === 'tv') params.set('type', 'tv');
      const response = await fetch(`/api/quiz/${movie.id}?${params}`);
      if (!response.ok) throw new Error('Quiz could not be loaded');
      const data = await response.json() as { attemptId: string; questions: LiveQuestion[] };
      setSession(data);
      setStarted(true);
    } catch {
      setBeginError('Could not load the questions. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Nothing is known until the local snapshot or the account loads.
  if (!hydrated) {
    return (
      <div className="mx-auto flex min-h-[80dvh] max-w-md flex-col items-center justify-center px-5" aria-busy="true">
        <span className="sr-only">Loading quiz…</span>
        <div className="aspect-[2/3] w-48 rotate-[-3deg] overflow-hidden rounded-md bg-surface-2" aria-hidden="true">
          <div className="shimmer h-full w-full" />
        </div>
        <div className="mt-10 h-3 w-28 rounded-pill bg-surface-2" aria-hidden="true" />
        <div className="mt-5 h-12 w-full rounded-md bg-surface-2" aria-hidden="true" />
        <div className="mt-3 h-12 w-3/4 rounded-md bg-surface-2" aria-hidden="true" />
        <div className="mt-8 h-12 w-44 rounded-pill bg-surface-2" aria-hidden="true" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[80dvh] max-w-md flex-col items-center justify-center px-5 text-center">
        <div className="aspect-[2/3] w-36 rotate-[-4deg] overflow-hidden rounded-md">
          <PosterImage path={movie.poster} title={movie.title} year={movie.year} />
        </div>
        <p className="label mt-10">Proof quiz</p>
        <h1 className="mt-4 font-display text-5xl leading-none tracking-[-0.04em]">Sign in to prove it.</h1>
        <p className="mt-4 text-grey-300">
          Passing this quiz is what puts {movie.title} on your Watched list — and that only counts once it’s saved to your account.
        </p>
        <TransitionLink href={`/login?next=${encodeURIComponent(quizPath(movie))}`} className="pill pill-primary mt-8 px-8 py-4 text-[15px]">
          Sign in to take the quiz
        </TransitionLink>
        <TransitionLink href={detailPath(movie)} className="mt-4 text-[13px] text-grey-500 underline decoration-grey-500/50 underline-offset-4 hover:text-text">
          Back to the movie
        </TransitionLink>
      </div>
    );
  }

  if (verified && !finishedHere && !rerun) {
    return (
      <div className="mx-auto flex min-h-[80dvh] max-w-md flex-col items-center justify-center px-5 text-center">
        <p className="label">Already proved</p>
        <h1 className="mt-5 font-display text-5xl leading-none tracking-[-0.04em]">You’re good.</h1>
        <p className="mt-4 text-grey-300">{movie.title} is already on your Watched list with a verified mark.</p>
        <div className="mt-8 flex flex-col items-center gap-3">
          <TransitionLink href="/me" className="pill pill-primary">See your list</TransitionLink>
          <button type="button" onClick={() => { setRerun(true); void begin(); }} className="text-[13px] text-grey-500 underline decoration-grey-500/50 underline-offset-4 hover:text-text">
            Run the quiz again
          </button>
        </div>
      </div>
    );
  }

  if (capped && !finishedHere) {
    return (
      <div className="mx-auto flex min-h-[80dvh] max-w-md flex-col items-center justify-center px-5 text-center">
        <h1 className="font-display text-5xl leading-none tracking-[-0.04em]">That’s enough for today.</h1>
        <p className="mt-4 text-grey-300">Thirty attempts a day is the limit. Come back tomorrow — your list will still be here.</p>
        <TransitionLink href="/browse" className="pill mt-8">Browse something else</TransitionLink>
      </div>
    );
  }

  if (onCooldown && !finishedHere) return <CooldownGate until={cooldownUntil} movie={movie} />;

  if (started && session) {
    return (
      <div className="mx-auto max-w-5xl px-4 pb-24 pt-28 md:px-10 md:pt-36">
        <div className="mb-6 flex items-center justify-between">
          <button type="button" onClick={() => { setStarted(false); setSession(null); setFinishedHere(false); }} className="flex items-center gap-2 text-[13px] text-grey-500 hover:text-text">
            <ArrowLeft size={15} /> Leave quiz
          </button>
          <span className="label text-grey-500">{owner ? `Challenge from ${owner}` : 'Proof quiz'}</span>
        </div>
        <QuizEngine
          key={session.attemptId}
          movie={movie}
          questions={session.questions}
          attemptId={session.attemptId}
          owner={owner}
          onComplete={() => setFinishedHere(true)}
          onRetry={() => navigate('/browse')}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[85dvh] max-w-md flex-col items-center justify-center px-5 text-center">
      <motion.div
        className="aspect-[2/3] w-48 rotate-[-3deg] overflow-hidden rounded-md"
        initial={{ opacity: 0, y: 24, rotate: -10 }}
        animate={{ opacity: 1, y: 0, rotate: -3 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <PosterImage path={movie.poster} title={movie.title} year={movie.year} size="w780" />
      </motion.div>
      <p className="label mt-12">Before we start</p>
      <h1 className="mt-4 font-display text-[48px] leading-[0.95] tracking-[-0.04em] md:text-[64px]">{'Did you actually watch '}<span className="italic">{movie.title}</span>?</h1>
      <p className="mt-6 text-sm leading-relaxed text-grey-300">
        Three questions. Twenty seconds each. Two right and it goes on your Watched list as verified. Miss it and you wait six hours.
      </p>
      {beginError && <p className="mt-6 rounded-md border border-red/40 px-4 py-3 text-[13px] text-red">{beginError}</p>}
      <button type="button" onClick={() => void begin()} disabled={loading} className="pill pill-primary mt-8 px-8 py-4 text-[15px] disabled:opacity-60" data-cursor="Start quiz">
        {loading ? 'Drawing questions…' : 'Yes. Quiz me.'}
      </button>
      <button type="button" onClick={() => navigate(`/movie/${movie.id}`)} className="mt-4 text-[13px] text-grey-500 underline decoration-grey-500/50 underline-offset-4 hover:text-text">
        No, take me back
      </button>
    </div>
  );
}
