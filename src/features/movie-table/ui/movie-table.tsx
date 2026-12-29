"use client";

import { useState } from "react";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { MovieTableRow } from "./movie-table-row";
import type { SupportedLocale } from "@/shared/config/locales";
import type { Movie } from "@/entities/movie";
import { t } from "@/shared/i18n";

interface MovieTableProps {
  movies: Movie[];
  locale: SupportedLocale;
}

export function MovieTable({ movies, locale }: MovieTableProps) {
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8" />
            <TableHead className="w-12">#</TableHead>
            <TableHead>{t("title", locale)}</TableHead>
            <TableHead>{t("actors", locale)}</TableHead>
            <TableHead>{t("genre", locale)}</TableHead>
            <TableHead className="w-20">{t("year", locale)}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {movies.map((movie) => (
            <MovieTableRow
              key={movie.id}
              movie={movie}
              locale={locale}
              isOpen={openId === movie.id}
              onToggle={() => setOpenId((prev) => (prev === movie.id ? null : movie.id))}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
