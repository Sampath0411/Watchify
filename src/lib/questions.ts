import 'server-only';
import type { Difficulty, Movie, Question } from './types';

type Row = [Difficulty, string, string[], number];

const pool = (tmdbId: number, rows: Row[]): Question[] =>
  rows.map(([difficulty, prompt, options, correctIndex], i) => ({
    id: `${tmdbId}-${i}`,
    tmdbId,
    difficulty,
    prompt,
    options,
    correctIndex,
    reportCount: 0,
    isHidden: false,
  }));

const POOLS: Record<number, Question[]> = {
  157336: pool(157336, [
    ['easy', 'What is Cooper’s daughter’s name?', ['Murph', 'Brand', 'Chani', 'Joy'], 0],
    ['easy', 'What kind of farm was Cooper running before he left?', ['Corn', 'Dairy', 'Vineyard', 'Rice'], 0],
    ['easy', 'Who stays behind on Earth with Murph?', ['Tom', 'Brand', 'Romilly', 'Mann'], 0],
    ['easy', 'What is the name of the spacecraft?', ['Endurance', 'Discovery', 'Hermione', 'Pioneer'], 0],
    ['medium', 'What delays the crew by roughly 23 years on the first planet?', ['A dust storm', 'A giant wave', 'An ice storm', 'An engine failure'], 1],
    ['medium', 'Who is lost on that water planet?', ['Doyle', 'Romilly', 'Brand', 'Cooper'], 0],
    ['medium', 'What is Professor Brand trying to solve?', ['The gravity equation', 'A cure for blight', 'A new engine', 'A wormhole map'], 0],
    ['medium', 'Which actor plays the adult Murph?', ['Jessica Chastain', 'Anne Hathaway', 'Mackenzie Foy', 'Ellen Burstyn'], 0],
    ['hard', 'What turns out to be the “ghost” in Murph’s room?', ['Cooper sending data through gravity', 'A neighbour', 'A faulty sensor', 'Tom’s old radio'], 0],
    ['hard', 'What does Cooper enter to transmit the quantum data?', ['A black hole', 'A wormhole', 'A star', 'A nebula'], 0],
    ['hard', 'Where does Cooper reunite with Murph at the end?', ['Inside a tesseract', 'On a space station', 'On Earth', 'On Mann’s planet'], 0],
    ['hard', 'What caused the crops to fail on Earth?', ['Blight', 'Volcanic ash', 'A solar flare', 'Salt in the soil'], 0],
  ]),
  27205: pool(27205, [
    ['easy', 'What does Cobb steal for a living?', ['Secrets from dreams', 'Cars', 'Art', 'Passwords'], 0],
    ['easy', 'What is Cobb’s wife’s name?', ['Mal', 'Ariadne', 'Saito', 'Marion'], 0],
    ['easy', 'What object does Cobb spin to check if he is dreaming?', ['A top', 'A coin', 'A watch', 'A key'], 0],
    ['easy', 'Which city is the final job set in?', ['Sydney', 'Tokyo', 'Paris', 'Chicago'], 0],
    ['medium', 'What is a “kick” used for?', ['To wake someone from a dream', 'To start a dream', 'To erase a memory', 'To signal the police'], 0],
    ['medium', 'Who designs the dream city?', ['Ariadne', 'Eames', 'Nash', 'Yusuf'], 0],
    ['medium', 'What is Eames’s role in the team?', ['Forging identities', 'Driving the van', 'Planting the idea', 'Guarding the target'], 0],
    ['medium', 'What is waiting on the deepest dream level?', ['A snowy fortress', 'A city', 'A hotel', 'A train'], 0],
    ['hard', 'Which song is slowed down to signal the kick?', ['“La Vie en Rose”', '“Non, je ne regrette rien”', '“Hallelujah”', '“Sympathy for the Devil”'], 1],
    ['hard', 'Who stays behind in Limbo to find Saito?', ['Cobb', 'Arthur', 'Ariadne', 'Eames'], 0],
    ['hard', 'What does Fischer find instead of the real will?', ['A planted idea', 'A photograph', 'A录音', 'Nothing'], 0],
    ['hard', 'What does Cobb do after the final spin?', ['Walks away without looking', 'Calls his children', 'Confronts Mal', 'Boards a plane'], 0],
  ]),
  155: pool(155, [
    ['easy', 'Who is the Joker’s first target?', ['A mob bank', 'The GCPD', 'Wayne Enterprises', 'A museum'], 0],
    ['easy', 'What is Batman’s butler called?', ['Alfred', 'Gordon', 'Lucius', 'Dent'], 0],
    ['easy', 'Which city does Batman protect?', ['Gotham', 'Metropolis', 'Star City', 'Blüdhaven'], 0],
    ['easy', 'What does Harvey Dent become?', ['Two-Face', 'The Riddler', 'The Penguin', 'Bane'], 0],
    ['medium', 'What does the Joker give the people on the two ferries?', ['A detonator each', 'A map', 'A phone', 'A gun'], 0],
    ['medium', 'Who dies in the explosion?', ['Rachel Dawes', 'Gordon', 'Alfred', 'Lucius'], 0],
    ['medium', 'What does Lucius Fox give Batman?', ['A sonar suit', 'A new Batmobile', 'A grappling gun', 'A decrypted drive'], 0],
    ['medium', 'Which crime boss summoned to the Joker’s meeting refuses his deal?', ['Gambol', 'Maroni', 'Falcone', 'Sal'], 0],
    ['hard', 'How does the Joker disfigure Harvey Dent?', ['He burns half his face', 'He shoots him', 'He poisons him', 'He stabs him'], 0],
    ['hard', 'Why does Gordon let Batman take the blame at the end?', ['To keep Dent’s crimes hidden', 'To protect himself', 'He is bribed', 'He forgot the truth'], 0],
    ['hard', 'What does the Joker say he wants?', ['Chaos', 'Money', 'Power', 'Revenge'], 0],
    ['hard', 'Which character does Batman tackle off a rooftop?', ['The Joker', 'Two-Face', 'Gambol', 'Scarecrow'], 0],
  ]),
  496243: pool(496243, [
    ['easy', 'What job does Ki-woo first get in the Park house?', ['Tutor for the daughter', 'Driver', 'Housekeeper', 'Gardener'], 0],
    ['easy', 'Where does the Kim family live?', ['A semi-basement', 'A penthouse', 'A villa', 'A hostel'], 0],
    ['easy', 'What does the Park son collect?', ['Rocks', 'Stamps', 'Cars', 'Books'], 0],
    ['easy', 'What does Ki-taek do before the scheme?', ['Driving jobs', 'Teaching', 'Cooking', 'Nursing'], 0],
    ['medium', 'How does Ki-woo get the tutoring job?', ['He forges a university certificate', 'A friend refers him', 'He meets the mother at a gallery', 'He applies online'], 0],
    ['medium', 'What is the former housekeeper’s name?', ['Moon-gwang', 'Yeon-gyo', 'Ki-jung', 'Da-song'], 0],
    ['medium', 'What happens during the birthday camping trip?', ['Rain forces the party indoors', 'Someone is injured', 'The power fails', 'A guest leaves early'], 0],
    ['medium', 'What item is used to get the housekeeper fired?', ['Peach allergy', 'A stolen ring', 'A fake reference', 'A broken vase'], 0],
    ['hard', 'Who is hidden in the basement?', ['The former housekeeper’s husband', 'A burglar', 'A relative', 'The family dog'], 0],
    ['hard', 'What does Mr Park dislike about the smell?', ['People who take the subway', 'The rain', 'The food', 'The cleaning products'], 0],
    ['hard', 'What does Ki-woo imagine at the end?', ['Buying the house', 'Becoming a lawyer', 'Moving abroad', 'Starting a business'], 0],
    ['hard', 'What does Ki-taek do in the final scene?', ['He kills Dong-ik', 'He calls the police', 'He leaves the country', 'He returns to the basement'], 0],
  ]),
  244786: pool(244786, [
    ['easy', 'What instrument does Andrew play?', ['Drums', 'Piano', 'Trumpet', 'Violin'], 0],
    ['easy', 'What is the fictional conservatory called?', ['Schaffer Conservatory', 'Juilliard', 'Berklee', 'Curtis'], 0],
    ['easy', 'What is Fletcher’s first name?', ['Terence', 'Jim', 'Miles', 'Andrew'], 0],
    ['easy', 'What does Andrew’s father do?', ['High-school teacher', 'Doctor', 'Lawyer', 'Musician'], 0],
    ['medium', 'Which piece is the band struggling with early on?', ['“Whiplash”', '“Caravan”', '“Rhapsody in Blue”', '“Take Five”'], 0],
    ['medium', 'What does Fletcher throw at Andrew during rehearsal?', ['A chair', 'A drumstick', 'A cymbal', 'A metronome'], 0],
    ['medium', 'Who is Nicole?', ['Andrew’s girlfriend', 'His sister', 'A drummer', 'Fletcher’s daughter'], 0],
    ['medium', 'What instrument does Fletcher play?', ['Piano', 'Drums', 'Trumpet', 'None'], 0],
    ['hard', 'Which drummer did Fletcher drive to suicide?', ['Sean Casey', 'Jim Neiman', 'Miles Teller', 'Carl'], 0],
    ['hard', 'What piece does Andrew play in the final performance?', ['“Caravan”', '“Whiplash”', '“Bolero”', '“Take Five”'], 0],
    ['hard', 'What does Fletcher admit at the end?', ['He wanted to create a great musician', 'He was paid off', 'He hated teaching', 'He lied about the crash'], 0],
    ['hard', 'How does Andrew get the lead drummer spot?', ['He is moved from the alternate band', 'He pays Fletcher', 'He wins a competition', 'The old drummer quits'], 0],
  ]),
  329865: pool(329865, [
    ['easy', 'What is Louise’s profession?', ['Linguist', 'Physicist', 'Astronaut', 'Doctor'], 0],
    ['easy', 'What do the visitors’ written symbols look like?', ['Circular rings', 'Squares', 'Triangles', 'Vertical lines'], 0],
    ['easy', 'What is the name of the spacecraft?', ['Shell', 'Pod', 'Ring', 'Hive'], 0],
    ['easy', 'What is Louise’s daughter called?', ['Hannah', 'Agnes', 'Joy', 'Sarah'], 0],
    ['medium', 'How many spacecraft land on Earth?', ['Twelve', 'One', 'Three', 'Nine'], 0],
    ['medium', 'What is Ian’s job?', ['Physicist', 'Soldier', 'Doctor', 'Interpreter'], 0],
    ['medium', 'What is the alien language called?', ['Heptapod', 'Sanskrit', 'Linear B', 'Navajo'], 0],
    ['medium', 'Which country comes closest to attacking the ship?', ['China', 'Russia', 'India', 'Brazil'], 0],
    ['hard', 'What is unusual about the heptapod writing?', ['Its sentences are circular, not linear', 'It has no verbs', 'It can only be spoken', 'It changes every day'], 0],
    ['hard', 'What does Louise do once she understands the language?', ['Has a daughter knowing she will die', 'Leaves Earth', 'Destroys the ship', 'Warns the military'], 0],
    ['hard', 'How does Louise experience time after learning the language?', ['All at once', 'Much faster', 'In reverse only', 'Not at all'], 0],
    ['hard', 'What happens to the shell at the end?', ['It leaves', 'It explodes', 'It shrinks', 'It sinks'], 0],
  ]),
  545611: pool(545611, [
    ['easy', 'What does Evelyn run?', ['A laundromat', 'A restaurant', 'A bookstore', 'A hotel'], 0],
    ['easy', 'What is the family surname?', ['Wang', 'Chen', 'Lee', 'Kim'], 0],
    ['easy', 'Who is Joy?', ['Evelyn’s daughter', 'Her mother', 'Her sister', 'Her assistant'], 0],
    ['easy', 'What is the object that threatens every universe?', ['A bagel', 'A keychain', 'A phone', 'A rock'], 0],
    ['medium', 'What is Waymond’s job at the start?', ['Tax accountant', 'Chef', 'Teacher', 'Laundry owner'], 0],
    ['medium', 'Who is Deirdre?', ['A tax auditor', 'A neighbour', 'A chef', 'A scientist'], 0],
    ['medium', 'What is the villain’s name?', ['Jobu Tupaki', 'Waymond', 'Raccacoonie', 'Chaddy'], 0],
    ['medium', 'What is Raccacoonie?', ['A raccoon chef', 'A bagel', 'A universe', 'A song'], 0],
    ['hard', 'What does the everything bagel do?', ['Collapses everything into itself', 'Grants wishes', 'Traps people', 'Explodes'], 0],
    ['hard', 'How does Evelyn defeat Jobu?', ['By choosing kindness', 'By fighting her', 'By destroying the bagel', 'By leaving the universe'], 0],
    ['hard', 'What does Evelyn tell Joy near the end?', ['I love you', 'I’m sorry', 'Never give up', 'Go to school'], 0],
    ['hard', 'What happens to the rock family in their universe?', ['They are just rocks', 'They become human', 'They leave', 'They explode'], 0],
  ]),
  324857: pool(324857, [
    ['easy', 'What is Miles’s uncle called?', ['Aaron Davis', 'Peter Parker', 'Uncle Ben', 'Tony Stark'], 0],
    ['easy', 'What extra ability does Miles have that Peter lacks?', ['Invisibility', 'Web-swinging', 'Wall-crawling', 'Super strength'], 0],
    ['easy', 'Which school does Miles attend?', ['Brooklyn Visions', 'Midtown High', 'Empire State', 'Xavier’s'], 0],
    ['easy', 'What kind of animal bites Miles?', ['A spider', 'A bat', 'A wasp', 'A rat'], 0],
    ['medium', 'Where is the collider that brings the others over?', ['Alchemax', 'Oscorp', 'Stark Tower', 'Wayne Enterprises'], 0],
    ['medium', 'Which Spider-person is a cartoon pig?', ['Spider-Ham', 'Peni Parker', 'Spider-Man Noir', 'Gwen Stacy'], 0],
    ['medium', 'What does Miles’s father do for a living?', ['Police officer', 'Teacher', 'Doctor', 'Firefighter'], 0],
    ['medium', 'How many other spider-people arrive in Miles’s universe?', ['Five', 'Three', 'Seven', 'Four'], 0],
    ['hard', 'Who is the villain?', ['Kingpin', 'Scorpion', 'Doctor Octopus', 'Green Goblin'], 0],
    ['hard', 'How does Miles take down Kingpin?', ['With his venom strike', 'With a web shot', 'By trapping him', 'By calling the police'], 0],
    ['hard', 'Which song plays over Miles’s leap of faith?', ['“What’s Up”', '“Born to Be Wild”', '“Take On Me”', '“Mr. Brightside”'], 0],
    ['hard', 'What is Gwen’s father’s job?', ['Police chief', 'Teacher', 'Doctor', 'Chef'], 0],
  ]),
  419430: pool(419430, [
    ['easy', 'What is Chris’s girlfriend called?', ['Rose', 'Allison', 'Nicole', 'Megan'], 0],
    ['easy', 'What does Chris do for a living?', ['Photographer', 'Teacher', 'Doctor', 'Mechanic'], 0],
    ['easy', 'Where is the weekend spent?', ['At Rose’s parents’ house', 'In a hotel', 'At a gallery', 'On a campus'], 0],
    ['easy', 'What drink is Chris offered by the family?', ['Tea', 'Wine', 'Coffee', 'Milk'], 0],
    ['medium', 'What is the “sunken place”?', ['A hypnotic trap', 'A basement room', 'A film reference', 'A dream'], 0],
    ['medium', 'What does the Armitage family want from Chris?', ['His body and mind', 'His money', 'His photography', 'His car'], 0],
    ['medium', 'Who picks Chris up at the end?', ['His friend Rod', 'The police', 'Rose', 'A stranger'], 0],
    ['medium', 'What does Rose try to do when Chris leaves?', ['Hypnotize him again', 'Call the police', 'Hide', 'Apologise'], 0],
    ['hard', 'What is the blind art dealer’s name?', ['Jim Hudson', 'Dean Armitage', 'Rod', 'Walter'], 0],
    ['hard', 'What does Jim Hudson want?', ['Chris’s photographic ability', 'His eyes', 'His money', 'His house'], 0],
    ['hard', 'What is the maid’s name?', ['Georgina', 'Rose', 'Betsy', 'Deirdre'], 0],
    ['hard', 'How does the police officer read the final scene?', ['He thinks Chris attacked Rose’s family', 'He arrests Rose', 'He believes Chris at once', 'He calls an ambulance'], 0],
  ]),
  120467: pool(120467, [
    ['easy', 'What is M. Gustave’s job?', ['Concierge', 'Chef', 'Detective', 'Gardener'], 0],
    ['easy', 'What colour is the Grand Budapest?', ['Pink', 'Blue', 'White', 'Green'], 0],
    ['easy', 'Who is Zero?', ['The lobby boy', 'The owner', 'A guest', 'A detective'], 0],
    ['easy', 'Where is the hotel set?', ['A fictional European country', 'France', 'Austria', 'Italy'], 0],
    ['medium', 'Which painting is stolen?', ['“Boy with Apple”', '“The Birth of Venus”', '“Girl with a Pearl Earring”', '“The Dance Class”'], 0],
    ['medium', 'Who is blamed for the murder?', ['Gustave', 'Zero', 'Dmitri', 'Agatha'], 0],
    ['medium', 'Who hires the hitman?', ['Dmitri', 'Madame D.', 'Agatha', 'Zero'], 0],
    ['medium', 'What happens to Gustave?', ['He is executed', 'He escapes', 'He buys a new hotel', 'He retires'], 0],
    ['hard', 'What is the stolen painting’s subject holding?', ['An apple', 'A pear', 'A flower', 'A book'], 0],
    ['hard', 'Who inherits Madame D.’s fortune?', ['Gustave', 'Her son', 'Zero', 'Agatha'], 0],
    ['hard', 'What does Zero do with the hotel years later?', ['He buys it', 'He burns it', 'He sells it', 'He abandons it'], 0],
    ['hard', 'Who tells the story decades afterwards?', ['Zero, as an old man', 'Gustave', 'Agatha', 'Dmitri'], 0],
  ]),
  313369: pool(313369, [
    ['easy', 'What does Mia want to become?', ['An actress', 'A singer', 'A dancer', 'A director'], 0],
    ['easy', 'What does Seb dream of opening?', ['A jazz club', 'A record label', 'A school', 'A theatre'], 0],
    ['easy', 'Where is the story set?', ['Los Angeles', 'New York', 'Paris', 'London'], 0],
    ['easy', 'What is the name of Seb’s club?', ['Seb’s', 'The Blue Note', 'Ronald’s', 'The Lamp'], 0],
    ['medium', 'Which song does Mia perform at her first big audition?', ['“Audition”', '“A Lovely Night”', '“City of Stars”', '“Someone in the Crowd”'], 0],
    ['medium', 'What does Seb do at the restaurant?', ['Plays piano', 'Sings', 'Serves tables', 'Conducts'], 0],
    ['medium', 'At which observatory do Mia and Seb dance?', ['Griffith', 'Mount Wilson', 'Palomar', 'Lick'], 0],
    ['medium', 'Where does Mia go after her big break?', ['Paris', 'London', 'New York', 'Tokyo'], 0],
    ['hard', 'What happens in the final montage?', ['They imagine the life they could have had', 'They get married', 'They move together to New York', 'They open a club together'], 0],
    ['hard', 'Which of these is NOT a song from the film?', ['“Your Song”', '“Another Day of Sun”', '“I’m Still Here”', '“Start All Over”'], 0],
    ['hard', 'What does Seb buy for the club?', ['A piano', 'A microphone', 'A drum kit', 'A saxophone'], 0],
    ['hard', 'How does the film open?', ['With a song and dance in a traffic jam', 'With an argument', 'With an audition', 'With a car crash'], 0],
  ]),
  438631: pool(438631, [
    ['easy', 'What is the most valuable substance in the universe?', ['Spice', 'Gold', 'Water', 'Oil'], 0],
    ['easy', 'What is the desert planet called?', ['Arrakis', 'Caladan', 'Giedi Prime', 'Kaitain'], 0],
    ['easy', 'Who is Paul’s mother?', ['Lady Jessica', 'Chani', 'Irulan', 'Liet'], 0],
    ['easy', 'Which house is Paul heir to?', ['House Atreides', 'House Harkonnen', 'House Corrino', 'House Ordos'], 0],
    ['medium', 'What are the giant sandworms called?', ['Shai-Hulud', 'Makara', 'Bazraki', 'Gom Jabbar'], 0],
    ['medium', 'Who is the emperor?', ['Shaddam IV', 'Duke Leto', 'Baron Harkonnen', 'Feyd-Rautha'], 0],
    ['medium', 'What does spice allow?', ['Space travel and a longer life', 'Invisibility', 'Mind reading', 'Flight'], 0],
    ['medium', 'Who leads the Fremen?', ['Stilgar', 'Thufir Hawat', 'Duncan Idaho', 'Gurney Halleck'], 0],
    ['hard', 'What is a Gom Jabbar?', ['A poisoned needle', 'A blade', 'A shield', 'A worm'], 0],
    ['hard', 'What happens when a lasgun hits a shield?', ['Both explode', 'Nothing happens', 'The shield strengthens', 'The gun jams'], 0],
    ['hard', 'Who betrays House Atreides?', ['Dr Yueh', 'Thufir Hawat', 'Duncan Idaho', 'Gurney Halleck'], 0],
    ['hard', 'Who is Chani to Paul?', ['A Fremen from his visions', 'His sister', 'His cousin', 'A Harkonnen spy'], 0],
  ]),
};

const FILLER_GENRES = ['Western', 'Musical', 'Documentary', 'Game Show', 'Romance', 'Horror', 'Sport', 'News'];
const FILLER_NAMES = ['Meryl Streep', 'Tom Hanks', 'Sofia Coppola', 'Denis Villeneuve', 'Cate Blanchett', 'Idris Elba'];
const FILLER_LANGUAGES = ['French', 'Spanish', 'Mandarin', 'Japanese', 'Italian', 'German'];

/** Keeps order (the answer stays first) and drops blanks and repeats. */
function distinct(values: (string | undefined)[]): string[] {
  const out: string[] = [];
  for (const value of values) {
    const clean = value?.trim();
    if (clean && !out.includes(clean)) out.push(clean);
  }
  return out;
}

type Candidate = [Difficulty, string, string[], number] | null;

/** A working fallback pool derived from real catalogue metadata for movies without a curated set. */
function generatedPool(movie: Movie): Question[] {
  const director = movie.director?.trim() || '';
  const cast = movie.cast.map((person) => person.name?.trim()).filter(Boolean) as string[];
  const lead = cast[0] ?? '';
  const support = cast[1] ?? '';
  const realGenres = distinct(movie.genres);
  const fakeGenres = FILLER_GENRES.filter((genre) => !realGenres.includes(genre));
  const fakeNames = FILLER_NAMES.filter((name) => !cast.includes(name));
  const language = movie.language?.trim() || '';

  // Three real genres lets us ask which one is missing. Fewer than three and the
  // only honest question left is which one the film actually has.
  const genreRows: Candidate[] = realGenres.length >= 3
    ? [
        ['medium', `Which genre is NOT part of ${movie.title}?`, [fakeGenres[0], ...realGenres.slice(0, 3)], 0],
        ['hard', `Which of these is NOT a genre of ${movie.title}?`, [fakeGenres[1], ...realGenres.slice(-3)], 0],
      ]
    : realGenres.length >= 1
      ? [
          ['medium', `Which genre is ${movie.title}?`, [realGenres[0], ...fakeGenres.slice(0, 3)], 0],
        ]
      : [];

  const candidates: Candidate[] = [
    director ? ['easy', `Who directed ${movie.title}?`, [director, ...fakeNames.slice(0, 3)], 0] : null,
    movie.year >= 1900
      ? ['easy', `Which year did ${movie.title} come out?`, [String(movie.year), String(movie.year + 1), String(movie.year - 2), String(movie.year + 3)], 0]
      : null,
    lead ? ['easy', `Which of these actors appears in ${movie.title}?`, [lead, ...fakeNames.slice(0, 3)], 0] : null,
    ...genreRows,
    lead && support
      ? ['medium', `Who plays the lead in ${movie.title}?`, [lead, support, ...fakeNames.slice(0, 2)], 0]
      : null,
    language
      ? ['medium', `Which language is ${movie.title} in?`, [language, ...FILLER_LANGUAGES.filter((lang) => lang !== language).slice(0, 3)], 0]
      : null,
    movie.runtime > 0
      ? ['hard', `What is the runtime of ${movie.title}?`, [`${movie.runtime} min`, `${movie.runtime + 20} min`, `${movie.runtime - 15} min`, `${movie.runtime + 40} min`], 0]
      : null,
  ];

  const rows: Row[] = candidates
    .filter((row): row is Row => row !== null)
    .map((row) => [row[0], row[1], distinct(row[2]).slice(0, 4), 0] as Row)
    // A question needs four choices. Anything thinner would give the answer away.
    .filter((row) => row[2].length === 4);

  // Metadata can be thin on brand-new releases. Keep the pool drawable regardless.
  if (rows.length < 3) {
    const words = movie.title.trim().split(/\s+/).filter(Boolean).length;
    rows.push(['hard', `How many words are in the title of ${movie.title}?`, [`${words}`, `${words + 1}`, `${words + 2}`, `${Math.max(words - 1, 1)}`], 0]);
  }

  return pool(movie.id, rows);
}

export function getQuestionPool(movie: Movie): Question[] {
  return POOLS[movie.id] ?? generatedPool(movie);
}

export function drawQuestions(movie: Movie, excludeIds: string[] = []): Question[] {
  const available = getQuestionPool(movie).filter((question) => !question.isHidden && !excludeIds.includes(question.id));
  const source = available.length >= 3 ? available : getQuestionPool(movie).filter((q) => !q.isHidden);
  const shuffled = [...source].sort(() => Math.random() - 0.5);
  const byDifficulty: Question[] = [];
  (['easy', 'medium', 'hard'] as Difficulty[]).forEach((difficulty) => {
    const found = shuffled.find((question) => question.difficulty === difficulty);
    if (found) byDifficulty.push(found);
  });
  while (byDifficulty.length < 3 && byDifficulty.length < source.length) {
    const next = source.find((question) => !byDifficulty.includes(question));
    if (!next) break;
    byDifficulty.push(next);
  }
  return byDifficulty.sort(() => Math.random() - 0.5);
}

export const QUESTION_COUNT = Object.values(POOLS).reduce((sum, questions) => sum + questions.length, 0);
