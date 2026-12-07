import type { Movie, WrappedData } from './types';
import imdbSeed from './imdb-seed.json';

interface ImdbSeedEntry { id: string; rating: number; votes: number }
const imdbMap = imdbSeed as Record<string, ImdbSeedEntry>;

const m = (
  id: number,
  title: string,
  year: number,
  runtime: number,
  genres: string[],
  language: string,
  popularity: number,
  poster: string,
  director: string,
  tagline: string,
  overview: string,
  cast: [string, string][],
): Movie => ({
  id,
  title,
  year,
  runtime,
  // Match TMDB's genre names so a card never reads "SCI-FI" on one page and "Science Fiction" on another.
  genres: genres.map((genre) => (genre === 'Sci-Fi' ? 'Science Fiction' : genre)),
  language,
  popularity,
  poster,
  director,
  tagline,
  overview,
  cast: cast.map(([name, character]) => ({ name, character })),
});

export const MOVIES: Movie[] = [
  m(157336, 'Interstellar', 2014, 169, ['Sci-Fi', 'Adventure', 'Drama'], 'English', 92.4,
    'gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', 'Christopher Nolan', 'Mankind was born on Earth. It was never meant to die here.',
    'A team of explorers travels beyond the stars to find a new home for humanity, crossing a wormhole near Saturn while their families wait on a failing Earth.',
    [['Matthew McConaughey', 'Cooper'], ['Anne Hathaway', 'Brand'], ['Jessica Chastain', 'Murph'], ['Michael Caine', 'Professor Brand']]),

  m(27205, 'Inception', 2010, 148, ['Sci-Fi', 'Action', 'Thriller'], 'English', 88.1,
    'oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg', 'Christopher Nolan', 'Your mind is the scene of the crime.',
    'A thief who steals secrets from dreams takes one last job: planting an idea inside a sleeping target, a feat everyone says is impossible.',
    [['Leonardo DiCaprio', 'Cobb'], ['Joseph Gordon-Levitt', 'Arthur'], ['Elliot Page', 'Ariadne'], ['Tom Hardy', 'Eames'], ['Ken Watanabe', 'Saito']]),

  m(155, 'The Dark Knight', 2008, 152, ['Action', 'Crime', 'Drama'], 'English', 86.7,
    'qJ2tW6WMUDux911r6m7haRef0WH.jpg', 'Christopher Nolan', 'Why so serious?',
    'Batman faces an anarchic criminal mastermind who pushes Gotham to the edge, forcing the hero to question how far he will go to save his city.',
    [['Christian Bale', 'Bruce Wayne'], ['Heath Ledger', 'The Joker'], ['Aaron Eckhart', 'Harvey Dent'], ['Gary Oldman', 'Jim Gordon']]),

  m(496243, 'Parasite', 2019, 132, ['Thriller', 'Comedy', 'Drama'], 'Korean', 78.9,
    '7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', 'Bong Joon-ho', 'Act like you own the place.',
    'A struggling family schemes its way into the employ of a wealthy household, until a discovery in the basement turns the arrangement upside down.',
    [['Song Kang-ho', 'Kim Ki-taek'], ['Lee Sun-kyun', 'Park Dong-ik'], ['Cho Yeo-jeong', 'Park Yeon-gyo'], ['Choi Woo-shik', 'Kim Ki-woo']]),

  m(244786, 'Whiplash', 2014, 106, ['Drama', 'Music'], 'English', 62.3,
    '7fn624j5lj3xTme2SgiLCeuedmO.jpg', 'Damien Chazelle', 'The road to greatness can take you to the edge.',
    'An ambitious jazz drummer is pushed to his limit by a ruthless conservatory instructor who believes there are no second places.',
    [['Miles Teller', 'Andrew Neiman'], ['J.K. Simmons', 'Terence Fletcher'], ['Melissa Benoist', 'Nicole'], ['Paul Reiser', 'Jim Neiman']]),

  m(329865, 'Arrival', 2016, 116, ['Sci-Fi', 'Drama', 'Mystery'], 'English', 64.2,
    'x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg', 'Denis Villeneuve', 'Why are they here?',
    'A linguist is recruited to communicate with visitors whose written language reshapes the way she experiences time itself.',
    [['Amy Adams', 'Louise Banks'], ['Jeremy Renner', 'Ian Donnelly'], ['Forest Whitaker', 'Colonel Weber'], ['Michael Stuhlbarg', 'Agent Halpern']]),

  m(545611, 'Everything Everywhere All at Once', 2022, 139, ['Adventure', 'Sci-Fi', 'Comedy'], 'English', 70.8,
    'w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg', 'Daniel Kwan & Daniel Scheinert', 'The universe is so much bigger than you realize.',
    'An exhausted laundromat owner discovers she must connect with parallel-universe versions of herself to stop a being from collapsing every world at once.',
    [['Michelle Yeoh', 'Evelyn Wang'], ['Ke Huy Quan', 'Waymond Wang'], ['Stephanie Hsu', 'Joy Wang'], ['Jamie Lee Curtis', 'Deirdre Beaubeirdre']]),

  m(324857, 'Spider-Man: Into the Spider-Verse', 2018, 117, ['Animation', 'Action', 'Adventure'], 'English', 74.5,
    'iiZZdoQBEYBv6id8su7ImL0oCbD.jpg', 'Bob Persichetti, Peter Ramsey & Rodney Rothman', 'More than one wears the mask.',
    'A Brooklyn teenager becomes Spider-Man and meets five other spider-people pulled together from different dimensions.',
    [['Shameik Moore', 'Miles Morales'], ['Jake Johnson', 'Peter Parker'], ['Hailee Steinfeld', 'Gwen Stacy'], ['Mahershala Ali', 'Aaron Davis']]),

  m(419430, 'Get Out', 2017, 104, ['Horror', 'Thriller', 'Mystery'], 'English', 66.1,
    'tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg', 'Jordan Peele', "Just because you're invited, doesn't mean you're welcome.",
    'A young man visits his girlfriend’s family for the weekend and uncovers a horrifying secret behind their warm welcome.',
    [['Daniel Kaluuya', 'Chris Washington'], ['Allison Williams', 'Rose Armitage'], ['Bradley Whitford', 'Dean Armitage'], ['Caleb Landry Jones', 'Jeremy Armitage']]),

  m(120467, 'The Grand Budapest Hotel', 2014, 99, ['Comedy', 'Adventure', 'Crime'], 'English', 58.4,
    'eWdyYQreja6JGCzqHWXpWHDrrPo.jpg', 'Wes Anderson', 'A story of love and adventure.',
    'A legendary concierge and his trusted lobby boy become caught up in a stolen painting, a family fortune and a very suspicious cake.',
    [['Ralph Fiennes', 'M. Gustave'], ['Tony Revolori', 'Zero Moustafa'], ['Saoirse Ronan', 'Agatha'], ['Adrien Brody', 'Dmitri']]),

  m(313369, 'La La Land', 2016, 128, ['Romance', 'Music', 'Comedy'], 'English', 67.6,
    'uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg', 'Damien Chazelle', "Here's to the fools who dream.",
    'A jazz pianist and an aspiring actress fall in love in Los Angeles while chasing dreams that may not fit in the same life.',
    [['Ryan Gosling', 'Sebastian'], ['Emma Stone', 'Mia'], ['John Legend', 'Keith'], ['Rosemarie DeWitt', 'Laura']]),

  m(438631, 'Dune', 2021, 155, ['Sci-Fi', 'Adventure', 'Drama'], 'English', 82.3,
    'd5NXSklXo0qyIYkgV94XAgMIckC.jpg', 'Denis Villeneuve', 'Fear is the mind-killer.',
    'The son of a noble house is drawn into a fight over the desert planet Arrakis and the most valuable substance in the universe.',
    [['Timothée Chalamet', 'Paul Atreides'], ['Rebecca Ferguson', 'Lady Jessica'], ['Oscar Isaac', 'Duke Leto Atreides'], ['Zendaya', 'Chani']]),

  m(335984, 'Blade Runner 2049', 2017, 164, ['Sci-Fi', 'Drama', 'Mystery'], 'English', 56.9,
    'gajva2L0rPYkEWjzgFlBXCAVBE5.jpg', 'Denis Villeneuve', "There's an order to things.",
    'A replicant blade runner uncovers a secret that could upend the fragile line between human and machine, and goes looking for a man who disappeared thirty years ago.',
    [['Ryan Gosling', 'Officer K'], ['Harrison Ford', 'Rick Deckard'], ['Ana de Armas', 'Joi'], ['Sylvia Hoeks', 'Luv']]),

  m(872585, 'Oppenheimer', 2023, 180, ['Drama', 'History'], 'English', 80.7,
    'ptpr0kGAckfQkJeJIt8st5dglvd.jpg', 'Christopher Nolan', 'The world forever changes.',
    'The physicist who led the Manhattan Project races to build an atomic weapon, then spends the rest of his life facing what he set in motion.',
    [['Cillian Murphy', 'J. Robert Oppenheimer'], ['Emily Blunt', 'Kitty Oppenheimer'], ['Robert Downey Jr.', 'Lewis Strauss'], ['Matt Damon', 'Leslie Groves']]),

  m(346698, 'Barbie', 2023, 114, ['Comedy', 'Adventure', 'Fantasy'], 'English', 76.4,
    'iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg', 'Greta Gerwig', 'She can be anything.',
    'A doll living in a perfect pink world travels to the real one and discovers that being a person is a lot more complicated than the brochure suggested.',
    [['Margot Robbie', 'Barbie'], ['Ryan Gosling', 'Ken'], ['America Ferrera', 'Gloria'], ['Kate McKinnon', 'Weird Barbie']]),

  m(603, 'The Matrix', 1999, 136, ['Sci-Fi', 'Action'], 'English', 72.9,
    'f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg', 'Lana Wachowski & Lilly Wachowski', 'Welcome to the Real World.',
    'A hacker learns that the world he knows is a simulation and joins a rebellion fighting the machines that keep humanity asleep.',
    [['Keanu Reeves', 'Neo'], ['Laurence Fishburne', 'Morpheus'], ['Carrie-Anne Moss', 'Trinity'], ['Hugo Weaving', 'Agent Smith']]),

  m(680, 'Pulp Fiction', 1994, 154, ['Crime', 'Drama'], 'English', 69.3,
    'd5iIlFn5s0ImszYzBPb8JPIfbXD.jpg', 'Quentin Tarantino', "Let's go into business.",
    'Hitmen, a boxer, a gangster and his wife collide in a set of Los Angeles stories that fold back on themselves.',
    [['John Travolta', 'Vincent Vega'], ['Samuel L. Jackson', 'Jules Winnfield'], ['Uma Thurman', 'Mia Wallace'], ['Bruce Willis', 'Butch Coolidge']]),

  m(550, 'Fight Club', 1999, 139, ['Drama', 'Thriller'], 'English', 71.2,
    'pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', 'David Fincher', 'The first rule is, you do not talk about Fight Club.',
    'An insomniac office worker and a soap salesman start an underground club that grows into something far bigger and much darker.',
    [['Brad Pitt', 'Tyler Durden'], ['Edward Norton', 'The Narrator'], ['Helena Bonham Carter', 'Marla Singer'], ['Meat Loaf', 'Robert Paulson']]),

  m(238, 'The Godfather', 1972, 175, ['Crime', 'Drama'], 'English', 65.8,
    '3bhkrj58Vtu7enYsRolD1fZdja1.jpg', 'Francis Ford Coppola', "An offer you can't refuse.",
    'The aging head of a New York crime family hands control to his reluctant youngest son, who is pulled into a violent world of loyalty and revenge.',
    [['Marlon Brando', 'Don Vito Corleone'], ['Al Pacino', 'Michael Corleone'], ['James Caan', 'Sonny Corleone'], ['Diane Keaton', 'Kay Adams']]),

  m(278, 'The Shawshank Redemption', 1994, 142, ['Drama'], 'English', 68.5,
    '9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg', 'Frank Darabont', 'Fear can hold you prisoner. Hope can set you free.',
    'A banker sentenced to life in prison quietly earns the respect of the guards and the other inmates while holding on to something they cannot take away.',
    [['Tim Robbins', 'Andy Dufresne'], ['Morgan Freeman', 'Ellis Red Redding'], ['Bob Gunton', 'Warden Norton'], ['William Sadler', 'Heywood']]),

  m(129, 'Spirited Away', 2001, 125, ['Animation', 'Fantasy', 'Adventure'], 'Japanese', 61.7,
    '39wmItIWsg5sZMyRUHLkWBcuVCM.jpg', 'Hayao Miyazaki', 'The tunnel leads to a strange world.',
    'A ten-year-old wanders into a world of spirits and must work in a bathhouse to save her parents and find her way home.',
    [['Rumi Hiiragi', 'Chihiro Ogino'], ['Miyu Irino', 'Haku'], ['Mari Natsuki', 'Yubaba'], ['Bunta Sugawara', 'Kamaji']]),

  m(372058, 'Your Name.', 2016, 106, ['Animation', 'Romance', 'Drama'], 'Japanese', 59.2,
    'q719jXXEzOoYaps6babgKnONONX.jpg', 'Makoto Shinkai', 'Your name is...',
    'A boy in Tokyo and a girl in a mountain town begin swapping bodies in their sleep, building a connection that reaches further than either understands.',
    [['Ryunosuke Kamiki', 'Taki Tachibana'], ['Mone Kamishiraishi', 'Mitsuha Miyamizu'], ['Masami Nagasawa', 'Tsukasa Tachibana'], ['Etsuko Ichihara', 'Kitsune']]),

  m(37799, 'The Social Network', 2010, 120, ['Drama', 'History'], 'English', 57.8,
    'n0ybibhJtQ5icDqTp8eRytcIHJx.jpg', 'David Fincher', "You don't get to 500 million friends without making a few enemies.",
    'The founding of a social network turns into a story of ambition, betrayal and two lawsuits that reshape the people at the centre of it.',
    [['Jesse Eisenberg', 'Mark Zuckerberg'], ['Andrew Garfield', 'Eduardo Saverin'], ['Justin Timberlake', 'Sean Parker'], ['Armie Hammer', 'Cameron Winklevoss']]),

  m(1022789, 'Inside Out 2', 2024, 96, ['Animation', 'Comedy', 'Family'], 'English', 75.4,
    'vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg', 'Kelsey Mann', 'Meet the new emotions.',
    'Riley hits puberty and headquarters gets a makeover when a new set of emotions moves in and starts making all the decisions.',
    [['Amy Poehler', 'Joy'], ['Maya Hawke', 'Anxiety'], ['Kensington Tallman', 'Riley'], ['Liza Lapira', 'Disgust']]),

  m(354141, 'Coco', 2017, 105, ['Animation', 'Adventure', 'Family'], 'English', 60.6,
    'gGEsBPAijhVUFoiNpgZXqRVWJt2.jpg', 'Lee Unkrich & Adrian Molina', 'The celebration of a lifetime.',
    'A boy from a family that has banned music is pulled into the Land of the Dead, where he goes looking for the ancestor who might understand him.',
    [['Anthony Gonzalez', 'Miguel Rivera'], ['Gael García Bernal', 'Héctor'], ['Benjamin Bratt', 'Ernesto de la Cruz'], ['Ana Ofelia Murguía', 'Mamá Coco']]),
];

MOVIES.forEach((movie) => {
  const imdb = imdbMap[String(movie.id)];
  movie.imdbId = imdb?.id;
  movie.imdbRating = imdb?.rating;
  movie.imdbVotes = imdb?.votes;
});

export const MOVIE_BY_ID = new Map(MOVIES.map((movie) => [movie.id, movie]));

export const GENRES = Array.from(new Set(MOVIES.flatMap((movie) => movie.genres))).sort();
export const LANGUAGES = Array.from(new Set(MOVIES.map((movie) => movie.language))).sort();
export const YEARS = Array.from(new Set([2026, 2025, new Date().getFullYear(), ...MOVIES.map((movie) => movie.year)])).sort((a, b) => b - a);

export const POSTER_BASE = 'https://image.tmdb.org/t/p/';
export const posterUrl = (path: string, size: 'w342' | 'w780' = 'w342') =>
  `${POSTER_BASE}${size}/${path.replace(/^\//, '')}`;

export interface DemoProfile {
  username: string;
  name: string;
  bio: string;
  avatar: string;
  verified: number[];
  favorites: number[];
  watchlist: number[];
}

export const DEMO_PROFILES: DemoProfile[] = [
  {
    username: 'sam',
    name: 'Sam Iyer',
    bio: 'Sci-fi, sourdough, and the occasional three-hour film.',
    avatar: 'S',
    verified: [157336, 27205, 155, 496243, 244786, 329865, 545611, 324857, 419430, 120467, 313369, 438631, 335984, 872585, 346698, 603, 680, 550, 238, 278, 129, 372058, 37799, 354141],
    favorites: [157336, 496243, 329865, 545611],
    watchlist: [1022789],
  },
  {
    username: 'ravi',
    name: 'Ravi Menon',
    bio: 'If it has a heist in it, I have probably seen it.',
    avatar: 'R',
    verified: [27205, 155, 680, 550, 603, 238, 278, 37799, 438631, 872585],
    favorites: [680, 550, 155, 603],
    watchlist: [496243, 157336],
  },
  {
    username: 'meera',
    name: 'Meera Rao',
    bio: 'Subtitles on. Always.',
    avatar: 'M',
    verified: [496243, 129, 372058, 120467, 313369, 419430, 354141, 335984, 545611],
    favorites: [129, 372058, 496243, 354141],
    watchlist: [329865],
  },
];

export const getDemoProfile = (username: string) =>
  DEMO_PROFILES.find((profile) => profile.username.toLowerCase() === username.toLowerCase());

export function wrappedFor(profile: DemoProfile, movieById: Map<number, Movie> = MOVIE_BY_ID): WrappedData {
  const watched = profile.verified
    .map((id) => movieById.get(id))
    .filter((movie): movie is Movie => Boolean(movie));

  const genreCounts = new Map<string, number>();
  const decadeCounts = new Map<string, number>();
  watched.forEach((movie) => {
    movie.genres.forEach((genre) => genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1));
    const decade = `${Math.floor(movie.year / 10) * 10}s`;
    decadeCounts.set(decade, (decadeCounts.get(decade) ?? 0) + 1);
  });

  const topGenre = [...genreCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Drama';
  const topDecade = [...decadeCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '2010s';
  const rarest = [...watched].sort((a, b) => a.popularity - b.popularity)[0];
  const favorite = profile.favorites
    .map((id) => movieById.get(id))
    .find((movie): movie is Movie => Boolean(movie)) ?? watched[0];

  return {
    username: profile.username,
    name: profile.name,
    verifiedCount: watched.length,
    hours: Math.round(watched.reduce((sum, movie) => sum + movie.runtime, 0) / 60),
    topGenre,
    topDecade,
    favoriteTitle: favorite?.title ?? '—',
    favoriteRating: favorite?.imdbRating,
    rarestTitle: rarest?.title ?? '—',
    longestStreak: 12 + (profile.verified.length % 9),
    posters: (profile.favorites.length >= 4 ? profile.favorites : watched.slice(0, 4).map((movie) => movie.id)).slice(0, 4).map((id) => movieById.get(id)?.poster ?? ''),
    posterDetails: (profile.favorites.length >= 4 ? profile.favorites : watched.slice(0, 4).map((movie) => movie.id)).slice(0, 4).map((id) => {
      const movie = movieById.get(id);
      return { path: movie?.poster ?? '', title: movie?.title ?? '', year: movie?.year ?? 0 };
    }),
  };
}
