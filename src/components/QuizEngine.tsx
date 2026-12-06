'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Flag, RotateCcw } from 'lucide-react';
import type { Movie, Question } from '@/lib/types';
import { useStore } from '@/lib/store';
import { PosterImage } from './PosterImage';
import { ImdbBadge } from './ImdbBadge';
import { TransitionLink } from './Transition';

const KEYS = ['1', '2', '3', '4'];

export interface QuizResult {
  score: number;
  passed: boolean;
  questionIds: string[];
}

export function QuizEngine({
  movie,
  questions,
  onComplete,
  onRetry,
  compact = false,
  owner,
  persist = true,
}: {
  movie: Movie;
  questions: Question[];
  onComplete?: (result: QuizResult) => void;
  onRetry?: () => void;
  compact?: boolean;
  owner?: string;
  persist?: boolean;
}) {
  const { profile, reportQuestion, reports, markVerified, recordAttempt, addChallenge } = useStore();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [phase, setPhase] = useState<'question' | 'reveal' | 'result'>('question');
  const [time, setTime] = useState(profile.timerDisabled ? 999 : profile.extendedTimer ? 40 : 20);
  const [score, setScore] = useState(0);
  const [shown, setShown] = useState(false);
  const advanced = useRef(false);

  const limit = profile.timerDisabled ? 999 : profile.extendedTimer ? 40 : 20;
  const question = questions[step];

  const optionOrder = useMemo(() => {
    if (!question) return [];
    return question.options.map((text, index) => ({ text, index })).sort(() => Math.random() - 0.5);
  }, [question?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setTime(limit);
    setSelected(null);
    setPhase('question');
    advanced.current = false;
  }, [step, limit]);

  const advance = useCallback(() => {
    if (advanced.current) return;
    advanced.current = true;
    window.setTimeout(() => {
      if (step < questions.length - 1) {
        setStep((s) => s + 1);
      } else {
        setPhase('result');
        setShown(true);
      }
    }, 1250);
  }, [step, questions.length]);

  const answer = useCallback((choice: number) => {
    if (phase !== 'question' || selected !== null) return;
    setSelected(choice);
    if (choice === question.correctIndex) setScore((value) => value + 1);
    setPhase('reveal');
    advance();
  }, [phase, selected, question, advance]);

  useEffect(() => {
    if (phase !== 'question' || profile.timerDisabled) return;
    const interval = window.setInterval(() => {
      setTime((value) => {
        if (value <= 0.1) {
          window.clearInterval(interval);
          setPhase('reveal');
          advance();
          return 0;
        }
        return Math.round((value - 0.1) * 10) / 10;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [phase, advance, profile.timerDisabled]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (phase === 'result') return;
      const index = KEYS.indexOf(event.key);
      if (index >= 0) answer(optionOrder[index]?.index ?? index);
      if (event.key === 'Enter' && phase === 'question' && selected !== null) answer(selected);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, optionOrder, phase, selected]);

  const finalScore = phase === 'result' ? score : score;
  const passed = finalScore >= 2;

  useEffect(() => {
    if (phase !== 'result' || !shown) return;
    if (passed && persist) markVerified(movie.id);
    const result: QuizResult = { score: finalScore, passed, questionIds: questions.map((q) => q.id) };
    const uid = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}`;
    if (persist) recordAttempt({ id: uid, tmdbId: movie.id, questionIds: result.questionIds, score, passed, createdAt: new Date().toISOString() });
    if (owner && persist) {
      addChallenge({ id: uid, owner, challenger: profile.username, tmdbId: movie.id, passed, createdAt: new Date().toISOString() });
    }
    onComplete?.(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, shown]);

  const progress = Math.max(0, time / limit);
  const circumference = 2 * Math.PI * 20;

  if (!question) return null;

  return (
    <div className={`relative w-full ${compact ? '' : 'min-h-[calc(100vh-90px)]'}`}>
      <AnimatePresence mode="wait">
        {phase !== 'result' ? (
          <motion.div
            key={`q-${step}`}
            initial={{ opacity: 0, x: 60, rotate: 1.5 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -60, rotate: -1.5 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={compact ? 'py-4' : 'mx-auto flex min-h-[calc(100vh-120px)] max-w-3xl flex-col justify-center py-20'}
          >
            <div className="mb-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {questions.map((_, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <motion.span
                      className={`h-2.5 rounded-pill ${index < step ? 'bg-white' : index === step ? 'bg-white' : 'bg-white/20'}`}
                      animate={{ width: index === step ? 28 : 10 }}
                    />
                    {index < questions.length - 1 && <span className="h-px w-6 bg-white/20" />}
                  </div>
                ))}
              </div>
              <span className="label text-grey-500">{compact ? 'Live demo' : `Proof · ${step + 1}/${questions.length}`}</span>
            </div>

            <div className="mb-6 flex items-center justify-between gap-6">
              <div className="relative h-12 w-12 shrink-0">
                <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90">
                  <circle cx="24" cy="24" r="20" className="ring-track" fill="none" strokeWidth="2" />
                  <circle cx="24" cy="24" r="20" className="ring-progress" fill="none" strokeWidth="2" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)} />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] text-text">{profile.timerDisabled ? '∞' : Math.ceil(time)}</span>
              </div>
              <span className="label shrink-0 text-right" style={{ color: question.difficulty === 'hard' ? 'var(--text-muted)' : 'var(--grey-500)' }}>
                {question.difficulty} · {movie.title}
              </span>
            </div>

            <motion.h2
              key={question.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className={`font-display tracking-[-0.025em] text-text ${compact ? 'text-[26px] leading-[1.15] md:text-[32px]' : 'text-[30px] leading-[1.18] md:text-[46px]'}`}
            >
              {question.prompt}
            </motion.h2>

            <div className="mt-8 flex flex-col gap-2.5">
              {optionOrder.map((option, position) => {
                const isSelected = selected === option.index;
                const correct = phase === 'reveal' && option.index === question.correctIndex;
                const wrong = phase === 'reveal' && isSelected && option.index !== question.correctIndex;
                return (
                  <motion.button
                    key={option.index}
                    type="button"
                    onClick={() => answer(option.index)}
                    disabled={phase === 'reveal'}
                    animate={{
                      scale: isSelected && phase === 'question' ? 1.02 : 1,
                      opacity: phase === 'reveal' && !correct && !wrong ? 0.3 : 1,
                      backgroundColor: correct ? 'var(--invert)' : 'rgba(255,255,255,0.02)',
                      color: correct ? 'var(--invert-text)' : 'var(--text)',
                    }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex w-full items-center gap-4 rounded-md border px-5 py-4 text-left text-[15px] transition-colors md:py-5 ${isSelected ? 'border-white' : 'border-border hover:border-white/50'}`}
                    data-cursor={correct ? 'Correct' : 'Pick'}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-pill border border-current font-mono text-[11px] opacity-60">{KEYS[position]}</span>
                    <span className="flex-1">{option.text}</span>
                    {correct && <span className="font-display text-lg italic">✓</span>}
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => { reportQuestion(question.id); }}
                className="flex items-center gap-2 text-[12px] text-grey-500 transition-colors hover:text-text"
                disabled={reports.includes(question.id)}
              >
                <Flag size={13} strokeWidth={1.5} />
                {reports.includes(question.id) ? 'Reported — thanks' : 'Bad question?'}
              </button>
              <span className="hidden font-mono text-[10px] uppercase tracking-wider text-grey-500 md:block">Press 1-4 to answer</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={compact ? 'py-8' : 'flex min-h-[calc(100vh-120px)] items-center justify-center py-20'}
          >
            <motion.div
              initial={{ rotate: -8, scale: 0.9, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className={`relative w-full max-w-md overflow-hidden rounded-lg border ${passed ? 'border-white bg-white text-black' : 'border-border bg-ink text-text'} p-8 grain md:p-10`}
            >
              <AnimatePresence>
                {passed && (
                  <motion.div
                    className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-black/20"
                    initial={{ scale: 0, opacity: 0.8 }}
                    animate={{ scale: 2.4, opacity: 0 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                  />
                )}
              </AnimatePresence>
              <p className={`font-mono text-[11px] uppercase tracking-[0.14em] ${passed ? 'text-black/50' : 'text-grey-500'}`}>
                {passed ? 'Proof accepted' : 'Proof rejected'}
              </p>
              <CountUp value={finalScore} className={`mt-3 font-display text-[110px] leading-[0.85] tracking-[-0.05em] ${passed ? 'text-black' : 'text-text'}`} suffix="/3" />
              <p className={`mt-6 font-display text-[30px] italic leading-tight tracking-[-0.03em] ${passed ? 'text-black' : 'text-text'}`}>
                {passed ? 'Okay, you really watched it.' : 'Nope. Come back in 6 hours.'}
              </p>

              <div className="mt-8 flex items-end gap-5">
                <motion.div
                  className="w-24 shrink-0 overflow-hidden rounded-md"
                  initial={{ x: 80, opacity: 0, rotate: 6 }}
                  animate={{ x: 0, opacity: 1, rotate: 0 }}
                  transition={{ delay: 0.35, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <PosterImage path={movie.poster} title={movie.title} year={movie.year} />
                </motion.div>
                <div className="min-w-0 flex-1">
                  <p className={`truncate font-display text-2xl leading-tight ${passed ? 'text-black' : 'text-text'}`}>{movie.title}</p>
                  <p className={`mt-1 font-mono text-[10px] uppercase tracking-wider ${passed ? 'text-black/50' : 'text-grey-500'}`}>{movie.year} · {movie.runtime} min</p>
                  <div className="mt-3"><ImdbBadge movie={movie} compact inverted={passed} /></div>
                  {passed && (
                    <motion.p
                      className="mt-3 inline-block rotate-[-6deg] border-2 border-black px-3 py-1 font-display text-lg italic tracking-tight"
                      initial={{ scale: 2, opacity: 0, rotate: -20 }}
                      animate={{ scale: 1, opacity: 1, rotate: -6 }}
                      transition={{ delay: 0.55, type: 'spring', stiffness: 300, damping: 14 }}
                    >
                      VERIFIED
                    </motion.p>
                  )}
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                {owner && (
                  <p className={`text-sm ${passed ? 'text-black/60' : 'text-grey-300'}`}>
                    {owner} will be told you {passed ? 'passed' : 'tried'} their {movie.title} quiz.
                  </p>
                )}
                {passed ? (
                  <>
                    <TransitionLink href={owner ? `/w/${owner}` : '/me'} className={`pill ${passed ? 'border-black bg-black text-white' : ''}`}>
                      {owner ? 'Back to the card' : 'See your list'} <ArrowRight size={15} />
                    </TransitionLink>
                    {owner && (
                      <TransitionLink href="/me" className={`pill ${passed ? 'border-black text-black' : ''}`}>
                        Make your own wrapped <ArrowRight size={15} />
                      </TransitionLink>
                    )}
                  </>
                ) : (
                  <button type="button" onClick={onRetry} className="pill">
                    <RotateCcw size={15} /> Try another movie
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CountUp({ value, suffix = '', className }: { value: number; suffix?: string; className?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 700);
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span className={className}>{display}{suffix}</span>;
}
