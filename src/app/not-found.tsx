import { TransitionLink } from '@/components/Transition';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <p className="label">404</p>
      <h1 className="mt-6 font-display text-[80px] leading-none tracking-[-0.05em] md:text-[140px]">Not on the list.</h1>
      <p className="mt-6 max-w-sm text-grey-300">Whatever you were looking for is not here. The films are still over in browse.</p>
      <TransitionLink href="/browse" className="pill pill-primary mt-8 px-7 py-4">Browse films</TransitionLink>
    </div>
  );
}
