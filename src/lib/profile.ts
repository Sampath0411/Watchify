import { DEMO_PROFILES, getDemoProfile, type DemoProfile } from './seed';

export function profileFor(username: string): DemoProfile {
  const found = getDemoProfile(username);
  if (found) return found;
  return {
    ...DEMO_PROFILES[2],
    username,
    name: username,
    bio: 'Here for the films.',
    verified: [157336, 27205, 496243, 155, 244786, 329865, 545611],
    favorites: [27205, 157336, 496243, 329865],
    watchlist: [],
  };
}
