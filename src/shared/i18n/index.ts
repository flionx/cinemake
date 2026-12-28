import { SupportedLocale } from "../config/locales";
import { de } from "./locales/de";
import { en } from "./locales/en";
import { uk } from "./locales/uk";

export const translations = { en, de, uk } as const;
export type TranslationKey = keyof typeof en;

export function t(key: TranslationKey, locale: SupportedLocale): string {
  return translations[locale][key];
}
