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
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-8" />
            <TableHead className="w-11">#</TableHead>
            <TableHead className="w-[42%] sm:w-[30%]">{t("title", locale)}</TableHead>
            <TableHead className="hidden sm:table-cell sm:w-[34%]">{t("actors", locale)}</TableHead>
            <TableHead className="w-[28%] sm:w-[18%]">{t("genre", locale)}</TableHead>
            <TableHead className="w-14 px-1.5 sm:w-20 sm:px-2">{t("year", locale)}</TableHead>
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
