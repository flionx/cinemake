"use client";

import { Shuffle } from "lucide-react";
import type { MoviesRequest } from "@/shared/api/movies";
import { LOCALE_LABELS, SUPPORTED_LOCALES, type SupportedLocale } from "@/shared/config/locales";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Label } from "@/shared/ui/label";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { randomSeed } from "@/shared/lib/seed";
import { t } from "@/shared/i18n";

export type ToolbarValues = Pick<MoviesRequest, "locale" | "seed" | "avgLikes" | "avgReviews">;

interface ToolbarProps {
  values: ToolbarValues;
  onChange: (values: ToolbarValues) => void;
}

export function Toolbar({ values, onChange }: ToolbarProps) {
  const update = (patch: Partial<ToolbarValues>) => onChange({ ...values, ...patch });

  return (
    <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
      <div className="flex flex-col gap-1">
        <Label htmlFor="locale">{t("language", values.locale)}</Label>
        <Select
          value={values.locale}
          onValueChange={(v) => update({ locale: v as SupportedLocale })}
          modal={false}
        >
          <SelectTrigger id="locale" className="w-45 md:px-3 md:py-5">
            <SelectValue>{(value: SupportedLocale) => LOCALE_LABELS[value]}</SelectValue>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {SUPPORTED_LOCALES.map((loc) => (
              <SelectItem key={loc} value={loc}>
                {LOCALE_LABELS[loc]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="seed">{t("seed", values.locale)}</Label>
        <div className="relative w-30 md:w-45">
          <Input
            id="seed"
            className="pr-8 font-mono md:px-3 md:py-5 md:pr-8"
            value={values.seed}
            onChange={(e) => update({ seed: e.target.value })}
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center md:right-1">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="pointer-events-auto size-7"
              title={t("randomSeed", values.locale)}
              onClick={() => update({ seed: randomSeed() })}
            >
              <Shuffle className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="likes">{t("likes", values.locale)}</Label>
        <Input
          id="likes"
          type="number"
          min={0}
          max={10}
          step={0.1}
          className="md:w-30 md:px-3 md:py-5"
          value={values.avgLikes}
          onChange={(e) =>
            update({ avgLikes: Math.min(10, Math.max(0, Number.parseFloat(e.target.value) || 0)) })
          }
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="reviews">{t("reviews", values.locale)}</Label>
        <Input
          id="reviews"
          type="number"
          min={0}
          max={10}
          step={0.1}
          className="md:w-30 md:px-3 md:py-5"
          value={values.avgReviews}
          onChange={(e) =>
            update({
              avgReviews: Math.min(10, Math.max(0, Number.parseFloat(e.target.value) || 0))
            })
          }
        />
      </div>
    </div>
  );
}
