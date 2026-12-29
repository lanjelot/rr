import type { Event } from "./data";

// Mirrors GENRES in backend/raveroster/constants.py: events are tagged with the
// parent genres (`canonical_genres`), the subgenres are only shown for reference.
export const GENRES: { genre: string; subgenres: string[] }[] = [
  { genre: "Techno", subgenres: ["minimal", "melodic techno", "peak-time", "hypnotic", "acid techno", "dub techno", "industrial techno", "bush techno", "deep tech"] },
  { genre: "Hard Techno", subgenres: ["hard groove", "schranz", "hyper-techno", "hard tech", "industrial hard techno"] },
  { genre: "House", subgenres: ["tech house", "deep house", "afro house", "melodic house", "progressive house", "organic house", "acid house", "funky house", "jackin' house", "French house", "bass house", "Balearic"] },
  { genre: "Disco & Funk", subgenres: ["disco", "nu-disco", "italo", "disco-funk", "boogie", "Ibiza classics"] },
  { genre: "UKG & Breaks", subgenres: ["UKG", "2-step", "speed garage", "bassline", "breakbeat", "breaks", "electro", "electroclash", "footwork", "jersey club"] },
  { genre: "Drum & Bass", subgenres: ["DnB", "jungle", "liquid", "neurofunk", "jump up"] },
  { genre: "Dubstep & Bass", subgenres: ["dubstep", "riddim", "trap", "140", "half time", "midtempo", "glitch hop", "grime", "bass music"] },
  { genre: "Trance", subgenres: ["uplifting trance", "progressive trance", "tech trance", "vocal trance", "90s trance"] },
  { genre: "Psytrance", subgenres: ["psy", "progressive psy", "darkpsy", "forest", "hi-tech", "full-on", "goa", "psytech"] },
  { genre: "Hard Dance", subgenres: ["hardstyle", "rawstyle", "hardcore", "gabber", "happy hardcore", "UK hardcore", "hard house", "hard trance", "bounce", "hard bounce", "jumpstyle"] },
  { genre: "Ambient & Experimental", subgenres: ["ambient", "downtempo", "experimental", "noise", "IDM", "electronica", "ecstatic dance", "conscious dance"] },
  { genre: "Electronic", subgenres: ["EDM", "dance", "club", "rave"] },
];

export const GENRE_NAMES = GENRES.map(({ genre }) => genre);

// Each parent genre's colour, as text and as a chip. "Electronic" is the
// catch-all, so it stays neutral, like genres that aren't in GENRES.
// Full class strings so Tailwind picks them up at build time.
const GENRE_COLORS: Record<string, { text: string; chip: string }> = {
  "Techno": { text: "text-purple-700 dark:text-purple-300", chip: "bg-purple-100 text-purple-800 dark:bg-purple-400/15 dark:text-purple-300" },
  "Hard Techno": { text: "text-red-700 dark:text-red-300", chip: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300" },
  "House": { text: "text-amber-700 dark:text-amber-300", chip: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300" },
  "Disco & Funk": { text: "text-pink-700 dark:text-pink-300", chip: "bg-pink-100 text-pink-800 dark:bg-pink-400/15 dark:text-pink-300" },
  "UKG & Breaks": { text: "text-lime-700 dark:text-lime-300", chip: "bg-lime-100 text-lime-800 dark:bg-lime-400/15 dark:text-lime-300" },
  "Drum & Bass": { text: "text-orange-700 dark:text-orange-300", chip: "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-300" },
  "Dubstep & Bass": { text: "text-indigo-700 dark:text-indigo-300", chip: "bg-indigo-100 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-300" },
  "Trance": { text: "text-sky-700 dark:text-sky-300", chip: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300" },
  "Psytrance": { text: "text-green-700 dark:text-green-300", chip: "bg-green-100 text-green-800 dark:bg-green-400/15 dark:text-green-300" },
  "Hard Dance": { text: "text-rose-700 dark:text-rose-300", chip: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300" },
  "Ambient & Experimental": { text: "text-teal-700 dark:text-teal-300", chip: "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300" },
};

export function genreTextColor(genre: string): string {
  return GENRE_COLORS[genre]?.text ?? "";
}

export function genreChipColor(genre: string): string {
  return GENRE_COLORS[genre]?.chip ?? "";
}

// No genre selected means no genre filter.
export function matchesGenres(event: Event, selectedGenres: string[]): boolean {
  return selectedGenres.length === 0 || (event.canonical_genres ?? []).some((g) => selectedGenres.includes(g));
}

export function isClub(event: Event): boolean {
  return event.club === true;
}

// The parent genres, else the flyer's genres for events without any.
export function genreChips(event: Event): string[] {
  if (event.canonical_genres?.length) return event.canonical_genres;
  return (event.genre ?? "").split(",").map(genre => genre.trim()).filter(Boolean);
}
