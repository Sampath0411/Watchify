import { TransitionLink } from './Transition';

export function ShareMissing({ username, kind }: { username: string; kind: 'wrapped' | 'watchlist' }) {
  const wrapped = kind === 'wrapped';
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center px-5 text-center">
      <p className="label">{wrapped ? 'Wrapped' : 'Shared list'}</p>
      <h1 className="mt-5 font-display text-5xl leading-none tracking-[-0.04em] md:text-6xl">No one by that name.</h1>
      <p className="mt-5 text-sm leading-relaxed text-grey-300">
        <span className="font-mono text-[13px] text-text">@{username}</span> has not made a {wrapped ? 'wrapped card' : 'watchlist'} here. Check the link, or start your own in a couple of minutes.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <TransitionLink href="/browse" className="pill px-6 py-3">Browse films</TransitionLink>
        <TransitionLink href="/me" className="pill pill-primary px-6 py-3">Make your own</TransitionLink>
      </div>
    </div>
  );
}

export function WrappedEmpty({ name, username }: { name: string; username: string }) {
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center px-5 text-center">
      <p className="label">Wrapped</p>
      <h1 className="mt-5 font-display text-5xl leading-none tracking-[-0.04em] md:text-6xl">Nothing to wrap yet.</h1>
      <p className="mt-5 text-sm leading-relaxed text-grey-300">
        {name} has not passed a quiz here, so there is no year in film to show. One verified film is enough for a card worth sharing.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <TransitionLink href={`/l/${username}`} className="pill px-6 py-3">See the watchlist</TransitionLink>
        <TransitionLink href="/me" className="pill pill-primary px-6 py-3">Make your own</TransitionLink>
      </div>
    </div>
  );
}
