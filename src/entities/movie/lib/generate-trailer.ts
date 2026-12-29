import { createPagePrng } from "@/shared/lib/seed";
import { getTrailerLocaleData } from "@/shared/lib/trailer-locales";
import { VIDEOS } from "@/shared/config/videos";
import type { SupportedLocale } from "@/shared/config/locales";
import type { TrailerAudio, TrailerClip, TrailerParams, TrailerText } from "../model/types";

const FILTERS = [
  "none",
  "sepia(0.3) contrast(1.1)",
  "contrast(1.25) saturate(0.85)",
  "hue-rotate(20deg) contrast(1.1)",
  "grayscale(0.4) contrast(1.2)",
  "brightness(0.85) contrast(1.15)",
  "saturate(1.4) contrast(1.1)",
  "brightness(1.1) sepia(0.15) contrast(1.05)"
] as const;

const TEXT_ANIMATIONS: TrailerText["animation"][] = ["fade", "slideUp", "zoomIn"];

function pick<T>(prng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(prng() * arr.length)];
}

export async function generateTrailerParams(input: {
  seed: string;
  index: number;
  title: string;
  actor: string;
  locale: SupportedLocale;
}): Promise<TrailerParams> {
  const prng = createPagePrng(input.seed, `trailer:${input.index}`);
  const clipCount = 2 + Math.floor(prng() * 2);
  const totalDurationSec = 5 + prng() * 4;
  const clipDurationSec = totalDurationSec / clipCount;

  const clips: TrailerClip[] = [];
  for (let i = 0; i < clipCount; i++) {
    const video = pick(prng, VIDEOS);
    const filter = pick(prng, FILTERS);
    const zoomFrom = 1 + prng() * 0.15;
    const zoomTo = 1 + prng() * 0.15;
    const panFromX = (prng() - 0.5) * 0.1;
    const panFromY = (prng() - 0.5) * 0.1;
    const panToX = panFromX + (prng() - 0.5) * 0.1;
    const panToY = panFromY + (prng() - 0.5) * 0.1;
    const sourceStart = prng() * 2;

    clips.push({
      videoId: video.id,
      file: video.file,
      sourceStart,
      duration: clipDurationSec,
      zoomFrom,
      zoomTo,
      panFromX,
      panFromY,
      panToX,
      panToY,
      filter,
      transitionIn: i === 0 ? "cut" : "fade",
      transitionMs: i === 0 ? 0 : 300
    });
  }

  const durationMs = Math.round(totalDurationSec * 1000);
  const clipMs = Math.round(clipDurationSec * 1000);

  const { trailerTags, starring } = await getTrailerLocaleData(input.locale);

  const tag = pick(prng, trailerTags);
  const tagDurationMs = Math.max(500, Math.min(clipMs - 600, Math.round(durationMs * 0.35)));
  const starringStartMs = Math.min(clipMs + 300, Math.round(durationMs * 0.35));
  const starringDurationMs = Math.max(500, Math.min(clipMs - 600, Math.round(durationMs * 0.3)));
  const titleStartMs = Math.round(durationMs * 0.65);
  const titleDurationMs = Math.max(500, durationMs - titleStartMs);

  const texts: TrailerText[] = [
    {
      text: tag,
      startMs: 400,
      durationMs: tagDurationMs,
      animation: pick(prng, TEXT_ANIMATIONS),
      position: "bottom",
      fontSizePx: 32,
      fontWeight: 600,
      color: "#ffffff"
    },
    {
      text: `${starring} ${input.actor.toUpperCase()}`,
      startMs: starringStartMs,
      durationMs: starringDurationMs,
      animation: pick(prng, TEXT_ANIMATIONS),
      position: "bottom",
      fontSizePx: 28,
      fontWeight: 500,
      color: "#ffffff"
    },
    {
      text: input.title.toUpperCase(),
      startMs: titleStartMs,
      durationMs: titleDurationMs,
      animation: pick(prng, TEXT_ANIMATIONS),
      position: "center",
      fontSizePx: 72,
      fontWeight: 800,
      color: "#ffffff"
    }
  ];

  const audio: TrailerAudio = {
    bpm: 90 + Math.floor(prng() * 40),
    rootMidi: 57 + Math.floor(prng() * 12),
    scale: prng() < 0.5 ? "minor" : "major",
    hasRiser: prng() < 0.7,
    hasImpact: prng() < 0.8
  };

  return {
    seed: `${input.seed}:${input.index}`,
    durationMs,
    clips,
    texts,
    audio
  };
}
