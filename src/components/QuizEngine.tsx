'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flag, RotateCcw } from '@keyline-icons/react';
import type { Difficulty, Movie } from '@/lib/types';
import { useStore } from '@/lib/store';
import { PosterImage } from './PosterImage';
import { ImdbBadge } from './ImdbBadge';
import { TransitionLink } from './Transition';

const KEYS = ['1', '2', '3', '4'];

export interface LiveQuestion {
  id: string;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  token: string;
}

export interface QuizResult {
  score: number;
  passed: boolean;
  questionIds: string[];
}

interface Feedback { correctIndex: number; correct: boolean }

export function QuizEngine({
  movie,
  questions,
  attemptId,
  onComplete,
  onRetry,
  compact = false,
  owner,
  persist = true,
}: {
  movie: Movie;
  questions: LiveQuestion[];
  attemptId: string;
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
  const [feedback, setFeedback] = useState<Record<string, Feedback>>({});
  const [answers, setAnswers] = useState<{ questionId: string; token: string; selected: number }[]>([]);
  const [final, setFinal] = useState<{ score: number; passed: boolean } | null>(null);
  const [serverError, setServerError] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const advanced = useRef(false);

  const limit = profile.timerDisabled ? 999 : profile.extendedTimer ? 40 : 20;
  const question = questions[step];
  const currentFeedback = question ? feedback[question.id] : undefined;

  useEffect(() => {
    setTime(limit);
    setSelected(null);
    setPhase('question');
    setReportOpen(false);
    advanced.current = false;
  }, [step, limit]);

  const advance = useCallback(() => {
    if (advanced.current) return;
    advanced.current = true;
    window.setTimeout(() => {
      if (step < questions.length - 1) setStep((value) => value + 1);
      else setPhase('result');
    }, 1250);
  }, [step, questions.length]);

  const answer = useCallback(async (position: number) => {
    if (phase !== 'question' || selected !== null || !question) return;
    setSelected(position);
    setServerError('');
    try {
      const response = await fetch(`/api/quiz/${movie.id}${movie.mediaType === 'tv' ? '?type=tv' : ''}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'answer', attemptId, questionId: question.id, token: question.token, selected: position }),
      });
      if (!response.ok) throw new Error('Answer rejected');
      const result = await response.json() as Feedback;
      setFeedback((prev) => ({ ...prev, [question.id]: result }));
      setAnswers((prev) => [...prev, { questionId: question.id, token: question.token, selected: position }]);
      setPhase('reveal');
      advance();
    } catch {
      setServerError('That answer did not go through. Try again.');
      setSelected(null);
    }
  }, [phase, selected, question, attemptId, movie.id, advance]);

  useEffect(() => {
    if (phase !== 'question' || profile.timerDisabled) return;
    const interval = window.setInterval(() => {
      setTime((value) => {
        if (value <= 0.1) {
          window.clearInterval(interval);
          setPhase('reveal');
          setSelected(null);
          setFeedback((prev) => ({ ...prev, [question.id]: { correctIndex: -1, correct: false } }));
          advance();
          return 0;
        }
        return Math.round((value - 0.1) * 10) / 10;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [phase, advance, profile.timerDisabled, question?.id]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (phase === 'result') return;
      const index = KEYS.indexOf(event.key);
      if (index >= 0) void answer(index);
      if (event.key === 'Enter' && phase === 'question' && selected !== null) void answer(selected);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, phase, selected]);

  useEffect(() => {
    if (phase !== 'result' || final || !answers.length) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`/api/quiz/${movie.id}${movie.mediaType === 'tv' ? '?type=tv' : ''}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'finish', attemptId, answers }),
        });
        const data = await response.json() as { score?: number; passed?: boolean; error?: string; until?: number };
        if (cancelled) return;
        if (!response.ok) {
          setServerError(data.error ?? 'Could not record the attempt.');
          setFinal({ score: 0, passed: false });
          return;
        }
        const result = { score: data.score ?? 0, passed: Boolean(data.passed) };
        setFinal(result);
        if (result.passed && persist) markVerified(movie.id);
        if (persist) {
          const record = { id: attemptId, tmdbId: movie.id, questionIds: questions.map((item) => item.id), score: result.score, passed: result.passed, createdAt: new Date().toISOString() };
          recordAttempt(record);
          if (owner) addChallenge({ id: attemptId, owner, challenger: profile.username, tmdbId: movie.id, passed: result.passed, createdAt: record.createdAt });
        }
        onComplete?.({ score: result.score, passed: result.passed, questionIds: questions.map((item) => item.id) });
      } catch {
        if (!cancelled) { setServerError('Could not reach the server. Result not saved.'); setFinal({ score: 0, passed: false }); }
      }
    })();
    return () => { cancelled = true; };
  }, [phase, final, answers, attemptId, movie.id, questions, persist, owner, markVerified, recordAttempt, addChallenge, profile.username, onComplete]);

  const progress = Math.max(0, time / limit);
  const circumference = 2 * Math.PI * 20;
  const displayScore = final?.score ?? Object.values(feedback).filter((item) => item.correct).length;
  const passed = final?.passed ?? false;

  if (!question) return null;

  return (
    <div className={`relative w-full ${compact ? '' : 'min-h-[calc(100dvh-90px)]'}`}>
      {phase !== 'result' ? (
        <motion.div
          key={`q-${step}`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={compact ? 'py-4' : 'mx-auto flex min-h-[calc(100dvh-120px)] max-w-3xl flex-col justify-center py-20'}
        >
            <div className="mb-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {questions.map((_, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <motion.span className={`h-2.5 rounded-pill ${index <= step ? 'bg-white' : 'bg-white/20'}`} animate={{ width: index === step ? 28 : 10 }} />
                    {index < questions.length - 1 && <span className="h-px w-6 bg-white/20" />}
                  </div>
                ))}
              </div>
              <span className="label text-grey-500">{compact ? 'Proof quiz' : `Proof · ${step + 1}/${questions.length}`}</span>
            </div>

            <div className="mb-6 flex items-center justify-between gap-6">
              <div className="relative h-12 w-12 shrink-0">
                <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90">
                  <circle cx="24" cy="24" r="20" className="ring-track" fill="none" strokeWidth="2" />
                  <circle cx="24" cy="24" r="20" className="ring-progress" fill="none" strokeWidth="2" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)} />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] tabular-nums text-text">{profile.timerDisabled ? '∞' : Math.ceil(time)}</span>
              </div>
              <span className="label shrink-0 text-right text-grey-500">{question.difficulty} · {movie.title}</span>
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
              {question.options.map((option, position) => {
                const isSelected = selected === position;
                const correct = phase === 'reveal' && currentFeedback?.correctIndex === position;
                const wrong = phase === 'reveal' && isSelected && !correct;
                return (
                  <motion.button
                    key={position}
                    type="button"
                    onClick={() => void answer(position)}
                    disabled={phase === 'reveal'}
                    animate={{
                      scale: isSelected && phase === 'question' ? 1.02 : 1,
                      opacity: phase === 'reveal' && !correct && !wrong ? 0.3 : 1,
                      backgroundColor: correct ? 'var(--invert)' : 'rgba(255,255,255,0.02)',
                      color: correct ? 'var(--invert-text)' : 'var(--text)',
                    }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex min-h-[52px] w-full items-center gap-4 rounded-md border px-5 py-4 text-left text-[15px] transition-colors md:py-5 ${isSelected ? 'border-white' : 'border-border hover:border-white/50'}`}
                    data-cursor={correct ? 'Correct' : 'Pick'}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-pill border border-current font-mono text-[11px] opacity-60">{KEYS[position]}</span>
                    <span className="flex-1">{option}</span>
                    {correct && <span className="font-display text-lg italic">✓</span>}
                  </motion.button>
                );
              })}
            </div>

            {serverError && <p className="mt-4 text-[13px] text-red">{serverError}</p>}
            {phase === 'reveal' && currentFeedback?.correctIndex === -1 && (
              <p className="mt-4 text-[13px] text-grey-300">Time is up. That one counts as a miss.</p>
            )}

            <div className="mt-6">
              {reports.includes(question.id) ? (
                <p className="flex items-center gap-2 text-[12px] text-grey-500">
                  <Flag size={13} strokeWidth={1.5} /> Reported. We read every one.
                </p>
              ) : reportOpen ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] text-grey-500">What went wrong?</span>
                  {[
                    { id: 'wrong-answer', label: 'Wrong answer' },
                    { id: 'two-answers', label: 'Two answers fit' },
                    { id: 'typo', label: 'Typo' },
                    { id: 'wrong-film', label: 'Wrong film' },
                  ].map((reason) => (
                    <button
                      key={reason.id}
                      type="button"
                      onClick={() => { reportQuestion(question.id, reason.id); setReportOpen(false); }}
                      className="flex min-h-[44px] items-center rounded-pill border border-border px-4 text-[11px] text-grey-300 transition-colors hover:border-white/50 hover:text-text"
                    >
                      {reason.label}
                    </button>
                  ))}
                  <button type="button" onClick={() => setReportOpen(false)} className="text-[11px] text-grey-500 underline underline-offset-4">Cancel</button>
                </div>
              ) : (
                <button type="button" onClick={() => setReportOpen(true)} className="flex items-center gap-2 text-[12px] text-grey-500 transition-colors hover:text-text">
                  <Flag size={13} strokeWidth={1.5} /> Bad question?
                </button>
              )}
            </div>
            <div className="mt-4 hidden font-mono text-[10px] uppercase tracking-wider text-grey-500 md:block">Press 1-4 to answer</div>
            </motion.div>
        ) : (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={compact ? 'py-8' : 'flex min-h-[calc(100dvh-120px)] items-center justify-center py-20'}>
            <motion.div
              initial={{ rotate: -8, scale: 0.9, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className={`relative w-full max-w-md overflow-hidden rounded-lg border ${passed ? 'border-white bg-white text-black' : 'border-border bg-ink text-text'} p-8 grain md:p-10`}
            >
              {passed && (
                <motion.div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-black/20" initial={{ scale: 0, opacity: 0.8 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ duration: 1.2, ease: 'easeOut' }} />
              )}
              <p className={`font-mono text-[11px] uppercase tracking-[0.14em] ${passed ? 'text-black/50' : 'text-grey-500'}`}>
                {passed ? 'Proof accepted' : 'Proof rejected'}
              </p>
              <CountUp value={displayScore} className={`mt-3 font-display text-[110px] leading-[0.85] tracking-[-0.05em] ${passed ? 'text-black' : 'text-text'}`} suffix="/3" />
              <p className={`mt-6 font-display text-[30px] italic leading-tight tracking-[-0.03em] ${passed ? 'text-black' : 'text-text'}`}>
                {passed ? 'Okay, you really watched it.' : serverError || 'Nope. Come back in 6 hours.'}
              </p>

              <div className="mt-8 flex items-end gap-5">
                <motion.div className="w-24 shrink-0 overflow-hidden rounded-md" initial={{ x: 80, opacity: 0, rotate: 6 }} animate={{ x: 0, opacity: 1, rotate: 0 }} transition={{ delay: 0.35, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                  <PosterImage path={movie.poster} title={movie.title} year={movie.year} />
                </motion.div>
                <div className="min-w-0 flex-1">
                  <p className={`truncate font-display text-2xl leading-tight ${passed ? 'text-black' : 'text-text'}`}>{movie.title}</p>
                  <p className={`mt-1 font-mono text-[10px] uppercase tracking-wider ${passed ? 'text-black/50' : 'text-grey-500'}`}>{movie.year} · {movie.runtime} min</p>
                  <div className="mt-3"><ImdbBadge movie={movie} compact inverted={passed} /></div>
                  {passed && (
                    <motion.p className="mt-3 inline-block rotate-[-6deg] border-2 border-black px-3 py-1 font-display text-lg italic tracking-tight" initial={{ scale: 2, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: -6 }} transition={{ delay: 0.55, type: 'spring', stiffness: 300, damping: 14 }}>
                      VERIFIED
                    </motion.p>
                  )}
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                {owner && <p className={`text-sm ${passed ? 'text-black/60' : 'text-grey-300'}`}>{owner} will be told you {passed ? 'passed' : 'tried'} their {movie.title} quiz.</p>}
                {passed ? (
                  <>
                    <TransitionLink href={owner ? `/w/${owner}` : '/me'} className={`pill ${passed ? 'border-black bg-black text-white' : ''}`}>
                      {owner ? 'Back to the card' : 'See your list'} <ArrowRight size={15} />
                    </TransitionLink>
                    {owner && <TransitionLink href="/me" className={`pill ${passed ? 'border-black text-black' : ''}`}>Make your own wrapped <ArrowRight size={15} /></TransitionLink>}
                  </>
                ) : (
                  <button type="button" onClick={onRetry} className="pill"><RotateCcw size={15} /> Try another movie</button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
    </div>
  );
}

function CountUp({ value, suffix = '', className }: { value: number; suffix?: string; className?: string }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, (now - start) / 700);
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    setDisplay(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span className={className}>{display}{suffix}</span>;
}
