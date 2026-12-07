import type { Movie } from './types';
import { GENRES, MOVIES, MOVIE_BY_ID } from './seed';
import { imdbForTmdb, imdbRating } from './imdb';

const API = 'https://api.themoviedb.org/3';
const IMAGE = 'https://image.tmdb.org/t/p/';

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English', ko: 'Korean', ja: 'Japanese', hi: 'Hindi', ta: 'Tamil', te: 'Telugu',
  fr: 'French', es: 'Spanish', it: 'Italian', de: 'German', zh: 'Chinese', ru: 'Russian', pt: 'Portuguese',
};

const languageName = (code: string) => LANGUAGE_NAMES[code] ?? code.toUpperCase();

let genreMap: Map<number, string> | null = null;

function key() {
  return process.env.TMDB_API_KEY || process.env.TMDB_READ_ACCESS_TOKEN || '';
}

async function tmdb<T>(path: string, params: Record<string, string | number> = {}): Promise<T | null> {
  const apiKey = key();
  if (!apiKey) return null;
  const url = new URL(`${API}${path}`);
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('language', 'en-US');
  Object.entries(params).forEach(([name, value]) => url.searchParams.set(name, String(value)));
  try {
    const response = await fetch(url.toString(), { next: { revalidate: 3600 } });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function genres(): Promise<Map<number, string>> {
  if (genreMap) return genreMap;
  const data = await tmdb<{ genres: { id: number; name: string }[] }>('/genre/movie/list');
  genreMap = new Map(data?.genres.map((genre) => [genre.id, genre.name]) ?? []);
  return genreMap;
}

type TmdbResult = {
  id: number;
  title?: string;
  name?: string;
  media_type?: string;
  release_date?: string;
  first_air_date?: string;
  runtime?: number;
  episode_run_time?: number[];
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  original_language?: string;
  popularity?: number;
  poster_path?: string | null;
  overview?: string;
  vote_average?: number;
  external_ids?: { imdb_id?: string };
  created_by?: { name: string }[];
};

const TV_GENRE_IDS: Record<number, string> = {
  10759: 'Action', 16: 'Animation', 35: 'Comedy', 80: 'Crime', 99: 'Documentary', 18: 'Drama',
  10751: 'Family', 10762: 'Family', 9648: 'Mystery', 10763: 'Documentary', 10764: 'Drama',
  10765: 'Science Fiction', 10766: 'Drama', 10767: 'Drama', 10768: 'War', 37: 'Western',
};
const TV_GENRE_ALIASES: Record<string, string> = {
  'Action & Adventure': 'Action',
  'Sci-Fi & Fantasy': 'Science Fiction',
  'War & Politics': 'War',
  Soap: 'Drama',
  Talk: 'Drama',
  Reality: 'Drama',
  News: 'Documentary',
  Kids: 'Family',
};

async function mapResult(result: TmdbResult, genresMap: Map<number, string>, runtime?: number): Promise<Movie> {
  const year = Number((result.release_date ?? result.first_air_date)?.slice(0, 4)) || 0;
  const mapped = imdbForTmdb(result.id);
  const imdbId = result.external_ids?.imdb_id ?? mapped.imdbId;
  const imdb = imdbRating(imdbId);
  // List endpoints send genre_ids; the detail endpoint sends full genre objects instead.
  const namedGenres = result.genre_ids?.length
    ? result.genre_ids
      .map((id) => (result.media_type === 'tv' ? TV_GENRE_IDS[id] : genresMap.get(id)))
      .filter((g): g is string => Boolean(g))
    : (result.genres ?? []).map((genre) => TV_GENRE_ALIASES[genre.name] ?? genre.name);
  return {
    id: result.id,
    title: result.title ?? result.name ?? '',
    year,
    runtime: runtime || result.runtime || result.episode_run_time?.[0] || 0,
    mediaType: result.media_type === 'tv' ? 'tv' : undefined,
    imdbId,
    imdbRating: imdb?.rating ?? mapped.rating,
    imdbVotes: imdb?.votes ?? mapped.votes,
    genres: namedGenres,
    language: languageName(result.original_language ?? 'en'),
    popularity: Math.round((result.popularity ?? 0) * 10) / 10,
    poster: result.poster_path?.replace(/^\//, '') ?? '',
    overview: result.overview || 'No synopsis available.',
    director: '',
    tagline: '',
    cast: [],
  };
}

/** List endpoints do not return IMDb ids, so fill them in for consistent badges. */
async function withImdbRating(movie: Movie): Promise<Movie> {
  if (movie.imdbRating || !key()) return movie;
  const mapped = imdbForTmdb(movie.id);
  if (mapped.imdbId) {
    movie.imdbId = mapped.imdbId;
    movie.imdbRating = mapped.rating;
    movie.imdbVotes = mapped.votes;
    if (movie.imdbRating) return movie;
  }
  const external = await tmdb<{ imdb_id?: string }>(`/movie/${movie.id}/external_ids`);
  const info = imdbRating(external?.imdb_id);
  if (info) {
    movie.imdbId = external?.imdb_id;
    movie.imdbRating = info.rating;
    movie.imdbVotes = info.votes;
  }
  return movie;
}

export interface BrowseParams {
  query?: string;
  genre?: string;
  year?: string;
  language?: string;
  sort?: string;
  page?: number;
}

export interface BrowseResponse {
  results: Movie[];
  page: number;
  totalPages: number;
  totalResults: number;
  source: 'tmdb' | 'seed';
}

export async function browseMovies(params: BrowseParams): Promise<BrowseResponse> {
  const page = Math.max(1, params.page ?? 1);
  const genresMap = await genres();

  if (params.query) {
    // Multi-search so TV series (e.g. "All of Us Are Dead") show up alongside films.
    const data = await tmdb<{ results: TmdbResult[]; total_pages: number; total_results: number }>('/search/multi', {
      query: params.query,
      page,
      include_adult: 'false',
    });
    if (data) {
      const mapped = await Promise.all(data.results
        .filter((result) => result.poster_path && (result.media_type === 'movie' || result.media_type === 'tv'))
        .map((result) => mapResult(result, genresMap)));
      const results = await Promise.all(mapped.map(withImdbRating));
      return { results, page, totalPages: data.total_pages, totalResults: data.total_results, source: 'tmdb' };
    }
  } else {
    const search: Record<string, string | number> = {
      sort_by: params.sort === 'newest' ? 'release_date.desc' : params.sort === 'oldest' ? 'release_date.asc' : params.sort === 'rating' ? 'vote_average.desc' : 'popularity.desc',
      page,
      include_adult: 'false',
      append_to_response: 'external_ids',
      'vote_count.gte': params.sort === 'rating' ? 500 : 50,
    };
    const genreId = [...genresMap.entries()].find(([, name]) => name.toLowerCase() === params.genre?.toLowerCase())?.[0];
    if (genreId) search.with_genres = genreId;
    if (params.year) {
      search['primary_release_date.gte'] = `${params.year}-01-01`;
      search['primary_release_date.lte'] = `${params.year}-12-31`;
    }
    const data = await tmdb<{ results: TmdbResult[]; total_pages: number; total_results: number }>('/discover/movie', search);
    if (data) {
      const languageCode = Object.entries(LANGUAGE_NAMES).find(([, name]) => name === params.language)?.[0];
      let results = await Promise.all(data.results
        .filter((result) => result.poster_path)
        .map((result) => mapResult(result, genresMap)));
      if (languageCode) results = results.filter((movie) => movie.language === params.language);
      const enriched = await Promise.all(results.map(withImdbRating));
      return { results: enriched, page, totalPages: data.total_pages, totalResults: data.total_results, source: 'tmdb' };
    }
  }

  // Seed fallback — keeps the site fully usable without credentials.
  let results = [...MOVIES];
  if (params.query) {
    const term = params.query.toLowerCase();
    results = results.filter((movie) => movie.title.toLowerCase().includes(term));
  }
  if (params.genre) results = results.filter((movie) => movie.genres.includes(params.genre!));
  if (params.year) results = results.filter((movie) => String(movie.year) === params.year);
  if (params.language) results = results.filter((movie) => movie.language === params.language);
  results.sort((a, b) => params.sort === 'newest'
    ? b.year - a.year || b.popularity - a.popularity
    : params.sort === 'oldest'
      ? a.year - b.year
      : params.sort === 'rating'
        ? (b.imdbRating ?? b.popularity) - (a.imdbRating ?? a.popularity)
        : b.popularity - a.popularity);
  const pageSize = 20;
  return {
    results: results.slice((page - 1) * pageSize, page * pageSize),
    page,
    totalPages: Math.ceil(results.length / pageSize),
    totalResults: results.length,
    source: 'seed',
  };
}

type Credits = {
  cast: { name: string; character: string; profile_path: string | null }[];
  crew: { name: string; job: string }[];
};

type Videos = {
  results: { key: string; site: string; type: string; official?: boolean }[];
};

export async function getMovie(id: number, type: 'movie' | 'tv' = 'movie'): Promise<Movie | null> {
  const genresMap = await genres();
  const data = await tmdb<TmdbResult & { tagline?: string; credits?: Credits; videos?: Videos }>(`/${type}/${id}`, {
    append_to_response: 'credits,external_ids,videos',
  });
  if (data) {
    const movie = await mapResult(data, genresMap, data.runtime);
    movie.mediaType = type === 'tv' ? 'tv' : undefined;
    movie.director = type === 'tv'
      ? (data.created_by?.[0]?.name ?? '')
      : (data.credits?.crew.find((person) => person.job === 'Director')?.name ?? '');
    movie.tagline = data.tagline ?? '';
    movie.cast = (data.credits?.cast ?? []).slice(0, 12).map((person) => ({
      name: person.name,
      character: person.character,
      profile: person.profile_path ?? undefined,
    }));
    const clips = (data.videos?.results ?? []).filter((video) => video.site === 'YouTube');
    const trailer = clips.find((video) => video.type === 'Trailer' && video.official)
      ?? clips.find((video) => video.type === 'Trailer')
      ?? clips.find((video) => video.type === 'Teaser')
      ?? clips[0];
    movie.trailerKey = trailer?.key;
    return movie;
  }
  return type === 'movie' ? MOVIE_BY_ID.get(id) ?? null : null;
}

export function poster(path: string, size: 'w342' | 'w780' | 'original' = 'w342') {
  return `${IMAGE}${size}/${path.replace(/^\//, '')}`;
}

export async function trending(): Promise<Movie[]> {
  const data = await tmdb<{ results: TmdbResult[] }>('/trending/movie/week', { append_to_response: 'external_ids' });
  const genresMap = await genres();
  if (data) {
    const mapped = await Promise.all(data.results.filter((r) => r.poster_path).slice(0, 20).map((r) => mapResult(r, genresMap)));
    return Promise.all(mapped.map(withImdbRating));
  }
  return [...MOVIES].sort((a, b) => b.popularity - a.popularity).slice(0, 20);
}

export const FALLBACK_GENRES = GENRES;

/** Genre options come from TMDB's live list, topped up with the seed catalogue. */
export async function getBrowseGenres(): Promise<string[]> {
  const genresMap = await genres();
  return Array.from(new Set([...genresMap.values(), ...GENRES, 'Thriller', 'Documentary'])).sort((a, b) => a.localeCompare(b));
}
