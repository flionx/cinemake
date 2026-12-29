import type { SupportedLocale } from "../config/locales";

export interface TrailerLocaleData {
  trailerTags: string[];
  starring: string;
  genres: string[];
  titleTemplates: string[];
  titleNouns: string[];
  titleAdjectives: string[];
  titlePlaces: string[];
  titleSubtitles: string[];
  reviewParts: ReviewParts;
}

export interface ReviewParts {
  openers: string[];
  positives: string[];
  negatives: string[];
  closers: string[];
  contrast: string;
  join: string;
}

const loaders: Record<SupportedLocale, () => Promise<{ default: TrailerLocaleData }>> = {
  en: () => import("../../../data/locales/en.json"),
  de: () => import("../../../data/locales/de.json"),
  uk: () => import("../../../data/locales/uk.json")
};

export async function getTrailerLocaleData(locale: SupportedLocale): Promise<TrailerLocaleData> {
  const load = loaders[locale] ?? loaders.en;
  const file = await load();
  return file.default;
}
