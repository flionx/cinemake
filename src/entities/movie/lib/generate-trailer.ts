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
  "brightness(1.1) sepia(0.15) contrast(1.05)",
  "contrast(1.3) saturate(0.7) sepia(0.2)",
  "hue-rotate(-15deg) brightness(0.9)",
  "invert(0.05) contrast(1.2)",
  "blur(0.5px) contrast(1.1)"
] as const;

const TEXT_ANIMATIONS: TrailerText["animation"][] = [
  "fade",
  "slideUp",
  "zoomIn",
  "slideLeft",
  "slideRight",
  "scalePulse",
  "typewriter"
];

function pick<T>(prng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(prng() * arr.length)];
}

export async function generateTrailerParams(input: {
  seed: string;
  index: number;
  title: string;
  actor: string;
  locale: SupportedLocale;
  usedFirstClipIds?: string[];
}): Promise<TrailerParams> {
  const prng = createPagePrng(input.seed, `trailer:${input.index}`);
  const clipCount = 2 + Math.floor(prng() * 2);
  const totalDurationSec = 5 + prng() * 4;
  const clipDurationSec = totalDurationSec / clipCount;

  const clips: TrailerClip[] = [];
  for (let i = 0; i < clipCount; i++) {
    let video = pick(prng, VIDEOS);
    if (i === 0 && input.usedFirstClipIds && input.usedFirstClipIds.length > 0) {
      const available = VIDEOS.filter((v) => !input.usedFirstClipIds!.includes(v.id));
      video = available.length > 0 ? pick(prng, available) : video;
    }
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

  const { trailerTags, starring } = await getTrailerLocaleData(input.locale);

  const tag = pick(prng, trailerTags);
  const gapMs = 180;

  const tagStartMs = 300;
  const tagEndMs = Math.max(tagStartMs + 700, Math.round(durationMs * 0.32));
  const tagDurationMs = tagEndMs - tagStartMs;

  const starringStartMs = tagEndMs + gapMs;
  const starringEndMs = Math.max(starringStartMs + 700, Math.round(durationMs * 0.64));
  const starringDurationMs = starringEndMs - starringStartMs;

  const titleStartMs = starringEndMs + gapMs;
  const titleDurationMs = Math.max(900, durationMs - titleStartMs);

  const texts: TrailerText[] = [
    {
      text: tag,
      startMs: tagStartMs,
      durationMs: tagDurationMs,
      animation: pick(prng, TEXT_ANIMATIONS),
      position: "center",
      fontSizePx: 34,
      fontWeight: 600,
      color: "#ffffff"
    },
    {
      text: `${starring} ${input.actor.toUpperCase()}`,
      startMs: starringStartMs,
      durationMs: starringDurationMs,
      animation: pick(prng, TEXT_ANIMATIONS),
      position: "center",
      fontSizePx: 30,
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
