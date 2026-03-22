// utils/getGenreFont.ts
export const GENRES = [
  "Hip-Hop / Rap",
  "Rock & Roll",
  "Alternative Rock",
  "Metal / Punk / Ska",
  "R&B / Pop",
  "Electronic/Dance",
  "Jazz",
  "Blues",
  "Classical",
  "Folk/Acoustic",
  "Country",
  "Reggae",
  "World Music",
] as const;

type Genre = (typeof GENRES)[number];

/**
 * Map genre to its font.
 * Currently simplified: Hip-Hop → Painterz, Metal → NuttyNoises, others → DefaultFont.
 * Extend this later for individual fonts per genre.
 */
export function getGenreFont(genre: Genre | string): string {
  switch (genre) {
    case "Hip-Hop / Rap":
      return "Painterz";
    case "Metal / Punk / Ska":
      return "NuttyNoises";
    default:
      return "DefaultFont"; // fallback font for all other genres
  }
}
