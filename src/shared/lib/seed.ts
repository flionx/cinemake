import seedrandom from "seedrandom";

export function createPagePrng(seed: string, scope: string | number) {
  return seedrandom(`${seed}:${scope}`);
}

export function seedToInt32(seed: string, scope: string | number): number {
  const prng = createPagePrng(seed, scope);
  return Math.floor(prng() * 2_147_483_647);
}

export function randomSeed(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
