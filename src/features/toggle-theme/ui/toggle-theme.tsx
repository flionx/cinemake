"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/shared/ui/button";
import type { SupportedLocale } from "@/shared/config/locales";
import { t } from "@/shared/i18n";

export function ToggleTheme({ locale }: { locale: SupportedLocale }) {
  const [dark, setDark] = useState(() =>
    typeof document !== "undefined" ? document.documentElement.classList.contains("dark") : false
  );

  const toggle = () => {
    const next = document.documentElement.classList.toggle("dark");
    setDark(next);
  };

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-lg"
      onClick={toggle}
      title={t("theme", locale)}
      className="rounded-full"
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
