import seedrandom from "seedrandom";

export function createPagePrng(seed: string, page: number) {
  const combined = `${seed}:${page}`;
  return seedrandom(combined);
}

export function seedToInt32(seed: string, scope: string | number): number {
  const rng = seedrandom(`${seed}:${scope}`);
  return Math.floor(rng() * 2_147_483_647);
}
