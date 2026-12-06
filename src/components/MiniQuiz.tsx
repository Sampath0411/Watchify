'use client';

import { useMemo, useState } from 'react';
import { MOVIE_BY_ID } from '@/lib/seed';
import { drawQuestions } from '@/lib/questions';
import { QuizEngine } from './QuizEngine';

export function MiniQuiz() {
  const movie = MOVIE_BY_ID.get(157336)!;
  const [round, setRound] = useState(0);
  const [seed, setSeed] = useState<string[]>([]);
  const questions = useMemo(() => drawQuestions(movie, seed), [movie, seed]);

  return (
    <div id="try" className="scroll-mt-28">
      <QuizEngine
        key={round}
        movie={movie}
        questions={questions}
        compact
        persist={false}
        owner={undefined}
        onComplete={() => undefined}
        onRetry={() => {
          setSeed((prev) => [...prev, ...questions.map((q) => q.id)]);
          setRound((value) => value + 1);
        }}
      />
    </div>
  );
}
