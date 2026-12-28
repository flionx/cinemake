import seedrandom from "seedrandom";

export function createPagePrng(seed: string, page: number) {
  const combined = `${seed}:${page}`;
  return seedrandom(combined);
}

export function seedToInt32(seed: string, scope: string | number): number {
  const rng = seedrandom(`${seed}:${scope}`);
  return Math.floor(rng() * 2_147_483_647);
}

export function randomSeed(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
