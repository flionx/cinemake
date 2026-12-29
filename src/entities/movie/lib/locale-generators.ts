import type { TrailerLocaleData } from "@/shared/lib/trailer-locales";
import type { Review } from "../model/types";

function pick<T>(prng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(prng() * arr.length)];
}

function fillTemplate(template: string, prng: () => number, data: TrailerLocaleData): string {
  return template
    .replace("{noun}", pick(prng, data.titleNouns))
    .replace("{adj}", pick(prng, data.titleAdjectives))
    .replace("{place}", pick(prng, data.titlePlaces))
    .replace("{subtitle}", pick(prng, data.titleSubtitles))
    .replace("{number}", String(2 + Math.floor(prng() * 8)));
}

export function generateTitle(prng: () => number, data: TrailerLocaleData): string {
  const template = pick(prng, data.titleTemplates);
  return fillTemplate(template, prng, data);
}

export function generateGenre(prng: () => number, data: TrailerLocaleData): string {
  return pick(prng, data.genres);
}

function shuffle<T>(prng: () => number, items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateMovieReviews(
  prng: () => number,
  data: TrailerLocaleData,
  genre: string,
  count: number,
  authorGenerator: () => string
): Review[] {
  if (count <= 0) return [];

  const { openers, positives, negatives, closers, contrast, join } = data.reviewParts;
  const pool: string[] = [];

  for (const p of positives) {
    pool.push(`${p}.`);
    for (const c of closers) {
      pool.push(`${p} - ${c}`);
    }
    for (const n of negatives) {
      pool.push(`${p}, ${contrast} ${n}.`);
    }
  }

  for (const o of openers) {
    const opener = o.replace("{genre}", genre.toLowerCase());
    for (const p of positives) {
      pool.push(`${opener} ${p} ${join} ${pick(prng, closers)}`);
    }
  }

  const picked = shuffle(prng, pool).slice(0, count);

  return picked.map((text, idx) => ({
    id: idx + 1,
    author: authorGenerator(),
    text: text[0].toUpperCase() + text.slice(1)
  }));
}
