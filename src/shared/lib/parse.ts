export function parseNumber(raw: string | null, fallback: number): number {
  if (raw === null) return fallback;
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return fallback;
  return value;
}

export function parseRange(raw: string | null, fallback: number, min = 0, max = 10): number {
  const value = parseNumber(raw, fallback);
  return Math.min(max, Math.max(min, value));
}
