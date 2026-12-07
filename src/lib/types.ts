export type Difficulty = 'easy' | 'medium' | 'hard';

export interface CastMember {
  name: string;
  character: string;
  profile?: string;
}

export interface Movie {
  id: number;
  title: string;
  year: number;
  runtime: number;
  genres: string[];
  language: string;
  popularity: number;
  poster: string;
  imdbId?: string;
  imdbRating?: number;
  imdbVotes?: number;
  overview: string;
  director: string;
  cast: CastMember[];
  tagline: string;
  trailerKey?: string;
  /** TMDB treats movies and TV separately; series carry 'tv'. */
  mediaType?: 'movie' | 'tv';
}

export function detailPath(movie: Pick<Movie, 'id' | 'mediaType'>): string {
  return movie.mediaType === 'tv' ? `/movie/${movie.id}?type=tv` : `/movie/${movie.id}`;
}

export function quizPath(movie: Pick<Movie, 'id' | 'mediaType'>): string {
  return movie.mediaType === 'tv' ? `/quiz/${movie.id}?type=tv` : `/quiz/${movie.id}`;
}

export interface Question {
  id: string;
  tmdbId: number;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  correctIndex: number;
  reportCount: number;
  isHidden: boolean;
}

export type MovieStatus = 'none' | 'watchlist' | 'watched';

export interface UserMovie {
  tmdbId: number;
  status: MovieStatus;
  verifiedAt?: string;
  isFavorite?: boolean;
  favoriteRank?: number;
}

export interface QuizAttempt {
  id: string;
  tmdbId: number;
  questionIds: string[];
  score: number;
  passed: boolean;
  createdAt: string;
}

export interface Profile {
  username: string;
  name: string;
  bio: string;
  avatar: string;
  isPrivate: boolean;
  extendedTimer: boolean;
  timerDisabled?: boolean;
  theme: 'dark' | 'light';
}

export interface WrappedPoster {
  path: string;
  title: string;
  year: number;
}

export interface WrappedData {
  username: string;
  name: string;
  verifiedCount: number;
  hours: number;
  topGenre: string;
  topDecade: string;
  favoriteTitle: string;
  favoriteRating?: number;
  rarestTitle: string;
  longestStreak: number;
  posters: string[];
  posterDetails: WrappedPoster[];
}

export interface PublicChallenge {
  id: string;
  owner: string;
  challenger: string;
  tmdbId: number;
  passed: boolean;
  createdAt: string;
}
