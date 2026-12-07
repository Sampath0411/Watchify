'use client';

import { useEffect, useState } from 'react';
import { MOVIE_BY_ID } from '@/lib/seed';
import { useStore } from '@/lib/store';
import { QuizEngine, type LiveQuestion } from './QuizEngine';
import { TransitionLink } from './Transition';

interface Session { attemptId: string; questions: LiveQuestion[] }

export function MiniQuiz() {
  const { user, hydrated } = useStore();
  const movie = MOVIE_BY_ID.get(157336)!;
  const [round, setRound] = useState(0);
  const [exclude, setExclude] = useState<string[]>([]);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setSession(null);
    fetch(`/api/quiz/${movie.id}?exclude=${exclude.join(',')}`)
      .then((response) => response.json())
      .then((data: Session) => { if (!cancelled) setSession(data); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [movie.id, exclude, round, user]);

  if (hydrated && !user) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center px-4 py-10 text-center">
        <p className="font-display text-3xl leading-tight">Sign in to try the quiz.</p>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-grey-300">
          The same three questions, the same timer — and if you pass, Interstellar goes on your Watched list for real.
        </p>
        <TransitionLink href={`/login?next=${encodeURIComponent(`/quiz/${movie.id}`)}`} className="pill pill-primary mt-7 px-7 py-4" data-cursor="Sign in">
          Sign in to continue
        </TransitionLink>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-[420px] flex-col justify-center gap-4 py-8">
        <div className="h-3 w-24 shimmer rounded-pill" />
        <div className="h-10 w-3/4 shimmer rounded-md" />
        <div className="h-16 w-full shimmer rounded-md" />
        <div className="h-16 w-full shimmer rounded-md" />
        <div className="h-16 w-full shimmer rounded-md" />
        <p className="label mt-2">Drawing fresh questions…</p>
      </div>
    );
  }

  return (
    <div id="try" className="scroll-mt-28">
      <QuizEngine
        key={round}
        movie={movie}
        questions={session.questions}
        attemptId={session.attemptId}
        compact
        persist={false}
        onRetry={() => {
          setExclude((prev) => [...prev, ...session.questions.map((question) => question.id)]);
          setRound((value) => value + 1);
        }}
      />
    </div>
  );
}
