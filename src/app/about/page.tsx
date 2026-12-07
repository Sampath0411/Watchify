import type { Metadata } from 'next';
import { Footer } from '@/components/Chrome';
import { TransitionLink } from '@/components/Transition';
import { Marquee } from '@/components/Marquee';

export const metadata: Metadata = { title: 'About', alternates: { canonical: '/about' } };

export default function AboutPage() {
  return (
    <>
      <div className="mx-auto max-w-[1200px] px-5 pb-24 pt-32 md:px-10 md:pt-44">
        <p className="label">About</p>
        <h1 className="mt-5 max-w-4xl font-display text-[clamp(52px,10vw,120px)] leading-[0.9] tracking-[-0.045em]">
          Your list. <span className="italic">No lies.</span>
        </h1>

        <div className="mt-20 grid gap-14 md:grid-cols-[0.35fr_1fr] md:gap-20">
          <p className="label md:sticky md:top-32 md:self-start">Why this exists</p>
          <div className="space-y-8 text-[17px] leading-[1.6] text-grey-300">
            <p className="font-display text-[34px] leading-[1.15] tracking-[-0.03em] text-text md:text-[46px]">
              Everybody can tick “watched” in one tap. So nobody really believes the list.
            </p>
            <p>
              Watchify started with a simple question: what if a watched mark cost something? Not much. Just enough that you cannot add a film without remembering something about it.
            </p>
            <p>
              So you answer three questions before a film goes onto your Watched list. One about the plot, one about a scene, one about the ending or a small detail. Get two right and it sticks, with a verified mark. Get them wrong and you wait six hours.
            </p>
            <p>
              Then you make a card, send it to a friend, and they get to try the same quiz on the film you claimed. That is the whole loop. It is meant to be fun, not forensic.
            </p>
          </div>
        </div>

        <div className="mt-28 border-t border-border pt-12">
          <p className="label">How verification works</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              ['01', 'A pool of questions', 'Each film has at least twelve questions, with a hand-picked set for the most popular films. Three are drawn per attempt, one from each difficulty.'],
              ['02', 'A little friction', 'Twenty seconds an answer, shuffled options, six hours between failed attempts, and a daily cap so nobody can brute force it.'],
              ['03', 'You can report them', 'If a question is wrong, too easy, or gives the ending away, report it. After three reports it is hidden and queued for review.'],
            ].map(([number, title, body]) => (
              <div key={number} className="rounded-lg border border-border bg-ink p-7">
                <p className="font-mono text-[11px] text-grey-500">{number}</p>
                <h2 className="mt-4 font-display text-3xl leading-tight tracking-[-0.03em]">{title}</h2>
                <p className="mt-4 text-[14px] leading-relaxed text-grey-300">{body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-28 rounded-lg border border-border bg-ink p-8 md:p-14">
          <p className="label">The honest bit</p>
          <h2 className="mt-5 max-w-2xl font-display text-[42px] leading-[1.0] tracking-[-0.04em] md:text-[62px]">
            Someone can still read the plot and pass.
          </h2>
          <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-grey-300">
            We are not pretending this is a lie detector. The goal is friction and a good argument at the end of it. A list you had to work for is a list you can talk about.
          </p>
        </div>

        <div className="mt-28 border-t border-border pt-12">
          <p className="label">Data & credits</p>
          <div className="mt-6 max-w-2xl space-y-5 text-[15px] leading-relaxed text-grey-300">
            <p>
              Movie titles, posters, synopses, cast and related metadata come from <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" className="text-text underline decoration-grey-500 underline-offset-4 hover:decoration-white">The Movie Database (TMDB)</a>.
            </p>
            <p className="rounded-md border border-border p-5 font-mono text-[13px] leading-relaxed text-grey-300">
              This product uses the TMDB API but is not endorsed or certified by TMDB.
            </p>
            <p>
              Ratings come from <a href="https://www.imdb.com/" target="_blank" rel="noreferrer" className="text-text underline decoration-grey-500 underline-offset-4 hover:decoration-white">IMDb</a>’s non-commercial dataset, joined to each film through TMDB’s IMDb ID. Every rating links back to its IMDb page.
            </p>
            <p>
              Posters are served from TMDB and never stored or rehosted here. Questions are cached locally for this demo; in production they would be generated once per film and reviewed for the most popular titles.
            </p>
          </div>
        </div>

        <div className="mt-24 flex flex-wrap gap-3">
          <TransitionLink href="/browse" className="pill pill-primary px-7 py-4">Browse films</TransitionLink>
          <TransitionLink href="/" className="pill px-7 py-4">Back to the start</TransitionLink>
        </div>
      </div>
      <Marquee items={['Seen it? Prove it.', 'Your list. No lies.', 'No free ticks.']} />
      <Footer />
    </>
  );
}
