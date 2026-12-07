import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/LoginForm';
import { Footer } from '@/components/Chrome';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <>
      <div className="mx-auto flex min-h-[85vh] max-w-3xl flex-col justify-center px-5 pb-20 pt-32 md:px-10 md:pt-40">
        <p className="label">Sign in</p>
        <h1 className="mt-5 max-w-2xl font-display text-[clamp(52px,10vw,100px)] leading-[0.9] tracking-[-0.045em]">
          Take your list <span className="italic">with you.</span>
        </h1>
        <p className="body-copy mt-6 max-w-xl">
          Sign in to keep your verified films, favorites and wrapped card on every device. No password needed.
        </p>
        <div className="mt-12">
          <Suspense fallback={(
            <div className="w-full max-w-md" aria-busy="true">
              <span className="sr-only">Loading sign in…</span>
              <div className="h-[52px] w-full rounded-pill bg-surface-2" aria-hidden="true" />
              <div className="my-7 flex items-center gap-4" aria-hidden="true">
                <span className="h-px flex-1 bg-border" />
                <span className="h-3 w-6 rounded-pill bg-surface-2" />
                <span className="h-px flex-1 bg-border" />
              </div>
              <div className="h-3 w-24 rounded-pill bg-surface-2" aria-hidden="true" />
              <div className="mt-3 h-[52px] w-full rounded-pill bg-surface-2" aria-hidden="true" />
              <div className="mt-3 h-[52px] w-full rounded-pill bg-surface-2" aria-hidden="true" />
            </div>
          )}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
      <Footer />
    </>
  );
}
