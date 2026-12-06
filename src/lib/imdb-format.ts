export const imdbUrl = (imdbId: string) => `https://www.imdb.com/title/${imdbId}/`;

export const formatVotes = (votes: number) =>
  votes >= 1_000_000 ? `${(votes / 1_000_000).toFixed(1)}M` : votes >= 1000 ? `${Math.round(votes / 1000)}K` : String(votes);
