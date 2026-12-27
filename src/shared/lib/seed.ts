import seedrandom from "seedrandom";

export function createPagePrng(seed: string, page: number) {
  const combined = `${seed}:${page}`;
  return seedrandom(combined);
}
