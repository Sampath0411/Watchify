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
          <Suspense fallback={<p className="label">Loading sign in…</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
      <Footer />
    </>
  );
}
