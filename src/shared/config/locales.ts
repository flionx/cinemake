export const SUPPORTED_LOCALES = ["en", "de", "uk"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: SupportedLocale = "en";

export const LOCALE_LABELS: Record<SupportedLocale, string> = {
  en: "English (USA)",
  de: "Deutsch (Deutschland)",
  uk: "Українська (Україна)"
};
