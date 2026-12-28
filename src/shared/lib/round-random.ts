export function roundRandom(avg: number, prng: () => number) {
  if (avg <= 0) return 0;
  if (avg >= 10) return 10;
  const int = Math.floor(avg);
  const part = avg - int;
  return int + (prng() < part ? 1 : 0);
}
