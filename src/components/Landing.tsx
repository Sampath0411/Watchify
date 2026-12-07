'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Check, Clapperboard, ScanFace, Share2 } from 'lucide-react';
import { MOVIES, MOVIE_BY_ID } from '@/lib/seed';
import { PosterImage } from './PosterImage';
import { TransitionLink } from './Transition';
import { MiniQuiz } from './MiniQuiz';
import { Marquee } from './Marquee';

function Loader() {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(100);
      window.setTimeout(() => setDone(true), 200);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1250);
      setCount(Math.round(100 * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else window.setTimeout(() => setDone(true), 180);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black text-white"
          exit={{ clipPath: 'circle(150% at 50% 50%)' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="absolute left-1/2 top-1/2 -z-0 aspect-square w-[150vmax] rounded-full bg-white"
            initial={{ scale: 0 }}
            animate={{ scale: count / 100 }}
            transition={{ duration: 0.2, ease: 'linear' }}
            style={{ x: '-50%', y: '-50%' }}
          />
          <span className="relative z-10 font-display text-[90px] italic tracking-[-0.05em] text-white mix-blend-difference">{count}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PosterColumn({ movies, reverse = false }: { movies: typeof MOVIES; reverse?: boolean }) {
  return (
    <div className="relative h-[130%] w-[110px] shrink-0 overflow-hidden opacity-60 md:w-[170px]">
      <div className={`vertical-track ${reverse ? 'vertical-track-slow' : ''}`} style={reverse ? { animationDirection: 'reverse' } : undefined}>
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy === 1}>
            {movies.map((movie) => (
              <div key={`${movie.id}-${copy}`} className="mb-3 aspect-[2/3] w-full overflow-hidden rounded-md">
                <PosterImage path={movie.poster} title={movie.title} year={movie.year} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
    </div>
  );
}

const steps = [
  {
    Icon: Clapperboard,
    n: '01',
    title: 'Pick a film',
    body: 'Browse the library. Add anything to your watchlist, no questions asked. That part is easy on purpose.',
  },
  {
    Icon: ScanFace,
    n: '02',
    title: 'Take the quiz',
    body: 'Three questions. Twenty seconds each. One easy, one from a scene, one you only know if you stayed to the end.',
  },
  {
    Icon: Check,
    n: '03',
    title: 'Earn the tick',
    body: 'Get two right and it goes on Watched with a verified mark. Miss it and you wait six hours. Fair.',
  },
  {
    Icon: Share2,
    n: '04',
    title: 'Send it',
    body: 'Your wrapped card is ready. Post it, send the link, let your friends call your bluff — and make their own.',
  },
];

function HowItWorks() {
  const [active, setActive] = useState(0);
  const featured = MOVIE_BY_ID.get(157336)!;

  return (
    <section className="border-t border-border bg-black px-5 py-24 text-white md:px-10 md:py-36">
      <div className="mx-auto max-w-[1400px]">
        <p className="label">How it works</p>
        <h2 className="mt-5 max-w-3xl font-display text-[52px] leading-[0.98] tracking-[-0.04em] md:text-[88px]">
          Four steps. <span className="italic">Zero free ticks.</span>
        </h2>

        <div className="mt-16 grid gap-12 md:grid-cols-2 md:gap-20">
          <div className="flex flex-col gap-3 md:sticky md:top-32 md:self-start">
            {steps.map((step, index) => (
              <button
                key={step.n}
                type="button"
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
                className={`group flex items-start gap-5 rounded-lg border p-5 text-left transition-all duration-500 ${active === index ? 'border-white/40 bg-white/[0.06]' : 'border-transparent'}`}
                data-cursor="Step"
              >
                <span className={`font-mono text-xs ${active === index ? 'text-white' : 'text-grey-500'}`}>{step.n}</span>
                <span>
                  <span className={`block font-display text-3xl tracking-[-0.03em] transition-colors ${active === index ? 'text-white' : 'text-grey-500'}`}>{step.title}</span>
                  <AnimatePresence initial={false}>
                    {active === index && (
                      <motion.span
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="block overflow-hidden"
                      >
                        <span className="mt-2 block max-w-md text-sm leading-relaxed text-grey-300">{step.body}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </button>
            ))}
          </div>

          <div className="relative flex min-h-[460px] items-center justify-center md:min-h-[620px]">
            <div className="absolute inset-0 rounded-[40px] border border-white/10" />
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 30, rotate: active % 2 ? 2 : -2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-[340px] rounded-[36px] border border-white/15 bg-ink p-6 shadow-2xl"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="font-display text-xl tracking-tight">watchify<span className="text-grey-500">.</span></span>
                  <span className="label">{steps[active].n} / 04</span>
                </div>
                <div className="aspect-[2/3] overflow-hidden rounded-md">
                  <PosterImage path={featured.poster} title={featured.title} year={featured.year} size="w780" />
                </div>
                <p className="mt-5 font-display text-2xl leading-tight tracking-tight">{featured.title}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-grey-500">2014 · 169 min · Sci-Fi</p>
                <div className="mt-5 flex gap-2">
                  <span className="pill flex-1 justify-center bg-white text-black">{active < 2 ? 'Take the quiz' : active === 2 ? 'Verified' : 'Share wrapped'}</span>
                </div>
                <div className="mt-6 flex gap-2">
                  {[0, 1, 2].map((dot) => (
                    <span key={dot} className={`h-1.5 flex-1 rounded-pill ${dot <= (active === 3 ? 2 : active - 1) ? 'bg-white' : 'bg-white/15'}`} />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Landing() {
  return (
    <>
      <Loader />
      <section className="relative overflow-hidden border-b border-border px-5 pb-20 pt-36 md:px-10 md:pb-32 md:pt-48">
        <div className="pointer-events-none absolute inset-0 hidden justify-between px-6 md:flex">
          <PosterColumn movies={MOVIES.slice(0, 8)} />
          <PosterColumn movies={MOVIES.slice(8, 16)} reverse />
        </div>

        <div className="relative mx-auto max-w-5xl text-center">
          <motion.p
            className="label mb-8"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.6 }}
          >
            A movie tracker with a backbone
          </motion.p>
          <h1 className="font-display text-[clamp(64px,13vw,150px)] leading-[0.88] tracking-[-0.05em]">
            {['Seen it?', 'Prove it.'].map((word, index) => (
              <span key={word} className="mask-line">
                <motion.span
                  className={`block ${index === 1 ? 'italic' : ''}`}
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ delay: 1.05 + index * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            className="mx-auto mt-8 max-w-lg text-base leading-relaxed text-grey-300 md:text-lg"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.35, duration: 0.7 }}
          >
            Add a movie to Watched only after you pass a short quiz about it. Then share the card and let your friends try to catch you out.
          </motion.p>
          <motion.div
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.7 }}
          >
            <TransitionLink href="/browse" className="pill pill-primary px-7 py-4 text-[15px]" data-cursor="Browse">
              Browse movies <ArrowRight size={16} />
            </TransitionLink>
            <a href="#try" className="pill px-7 py-4 text-[15px]" data-cursor="Try it">
              Try the quiz <ArrowDown size={16} />
            </a>
          </motion.div>
        </div>
      </section>

      <Marquee />

      <section className="px-5 py-24 md:px-10 md:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="label">Live demo</p>
            <h2 className="mt-5 font-display text-[46px] leading-[1.0] tracking-[-0.04em] md:text-[70px]">
              Go on. <span className="italic">Test yourself.</span>
            </h2>
            <p className="body-copy mt-6 max-w-md">
              Same questions, same timer, no account. If you get two right, you will know exactly how this feels.
            </p>
            <p className="mt-8 font-mono text-[11px] uppercase tracking-wider text-grey-500">Interstellar · 2014 · 3 questions</p>
          </div>
          <div className="rounded-lg border border-border bg-ink p-5 md:p-10">
            <MiniQuiz />
          </div>
        </div>
      </section>

      <HowItWorks />

      <Marquee items={['Your list. No lies.', 'Send it. Let them call your bluff.', 'Six hours. No shortcuts.']} />

      <section className="px-5 py-28 md:px-10 md:py-40">
        <div className="mx-auto max-w-4xl text-center">
          <p className="label">One honest limitation</p>
          <h2 className="mt-6 font-display text-[clamp(44px,8vw,90px)] leading-[0.98] tracking-[-0.04em]">
            Someone can still <span className="italic">read the plot</span> and pass.
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-grey-300">
            We know. This is friction and fun, not a lie detector. The point is that ticking “watched” takes more than a tap — and that your friends can always check.
          </p>
          <TransitionLink href="/browse" className="pill pill-primary mt-10 px-8 py-4">
            Start your list <ArrowRight size={16} />
          </TransitionLink>
        </div>
      </section>
    </>
  );
}
