'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';

/** /wrapped always means "my card", so send people to their own handle. */
export default function WrappedRedirect() {
  const { profile, hydrated } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    router.replace(profile.username ? `/w/${profile.username}` : '/me');
  }, [hydrated, profile.username, router]);

  return <div className="min-h-[80vh]" aria-busy="true" />;
}
