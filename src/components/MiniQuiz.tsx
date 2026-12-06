'use client';

import { useEffect, useState } from 'react';
import { MOVIE_BY_ID } from '@/lib/seed';
import { QuizEngine, type LiveQuestion } from './QuizEngine';

interface Session { attemptId: string; questions: LiveQuestion[] }

export function MiniQuiz() {
  const movie = MOVIE_BY_ID.get(157336)!;
  const [round, setRound] = useState(0);
  const [exclude, setExclude] = useState<string[]>([]);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSession(null);
    fetch(`/api/quiz/${movie.id}?exclude=${exclude.join(',')}`)
      .then((response) => response.json())
      .then((data: Session) => { if (!cancelled) setSession(data); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [movie.id, exclude, round]);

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
