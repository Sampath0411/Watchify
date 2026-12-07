'use client';

import { useEffect, useState } from 'react';

const ENV_HOST = process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, '').replace(/\/+$/, '');
const CANONICAL = ENV_HOST || 'watchify-pink.vercel.app';

/** The host the app is actually served from, so share links copy the right domain. */
export function useSiteHost(): string {
  const [host, setHost] = useState(CANONICAL);
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.host) setHost(window.location.host);
  }, []);
  return host;
}

export { CANONICAL as CANONICAL_HOST };
