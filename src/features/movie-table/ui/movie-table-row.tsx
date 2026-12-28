"use client";

import { useState } from "react";
import { cn } from "cn";
import { ChevronDown, MessageCircle, Play, ThumbsUp } from "lucide-react";
import { TableCell, TableRow } from "@/shared/ui/table";
import type { SupportedLocale } from "@/shared/config/locales";
import type { Movie } from "@/entities/movie";
import { t } from "@/shared/i18n";

interface Props {
  movie: Movie;
  locale: SupportedLocale;
}

export function MovieTableRow({ movie, locale }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen((v) => !v)}>
        <TableCell>
          <ChevronDown className={cn("size-4 transition-transform", open && "-rotate-180")} />
        </TableCell>
        <TableCell className="text-muted-foreground">{movie.id}</TableCell>
        <TableCell className="font-medium">{movie.title}</TableCell>
        <TableCell className="max-w-xs truncate">{movie.actors.join(", ")}</TableCell>
        <TableCell>{movie.genre}</TableCell>
        <TableCell>{movie.year}</TableCell>
      </TableRow>

      {open && (
        <TableRow className="bg-muted/40 hover:bg-muted/40">
          <TableCell colSpan={6} className="p-0">
            <MovieContent movie={movie} locale={locale} />
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

function MovieContent({ movie, locale }: Props) {
  return (
    <div className="grid gap-6 p-4 md:grid-cols-[2fr_3fr]">
      <div className="space-y-2">
        <div className="relative aspect-video overflow-hidden rounded-md">
          <div className="absolute inset-0 bg-linear-to-b from-neutral-800 via-neutral-900 to-black" />
          <div className="relative flex h-full flex-col items-center justify-center px-6 text-center text-white">
            <div className="text-xl font-bold tracking-tight">{movie.title}</div>
            <div className="mt-1 text-xs text-neutral-400">
              {movie.year} · {movie.genre}
            </div>
          </div>
          <button
            type="button"
            disabled
            className="absolute inset-0 flex items-center justify-center bg-black/0 transition hover:bg-black/20 disabled:cursor-not-allowed"
          >
            <div className="rounded-full bg-black/60 p-3">
              <Play className="size-5 text-white" fill="currentColor" />
            </div>
          </button>
        </div>
        <div className="flex justify-center gap-2">
          <div className="bg-primary/80 text-accent flex w-fit items-center gap-1 rounded-full px-2 py-1">
            <span className="font-bold">{movie.likes}</span>
            <ThumbsUp className="size-4" />
          </div>
          <div className="bg-primary/80 text-accent flex w-fit items-center gap-1 rounded-full px-2 py-1">
            <span className="font-bold">{movie.reviews.length}</span>
            <MessageCircle className="size-4" />
          </div>
        </div>
      </div>

      <div className="space-y-2 text-wrap">
        <div className="space-x-3">
          <h3 className="inline-block p-0 text-lg font-semibold lg:text-xl">{movie.title}</h3>
          <span className="text-muted-foreground font-medium lg:text-base">
            {movie.year} · {movie.genre}
          </span>
          <div className="text-muted-foreground lg:text-base">
            {movie.duration} {t("minutes", locale)}
          </div>
        </div>

        <div className="lg:text-base">
          {t("director", locale)}: <span className="text-muted-foreground">{movie.director}</span>
        </div>
        <div className="lg:text-base">
          {t("actors", locale)}:{" "}
          <span className="text-muted-foreground">{movie.actors.join(", ")}</span>
        </div>

        <h4 className="font-medium lg:text-base">
          {t("reviews", locale)} ({movie.reviews.length})
        </h4>
        <div className="p-1">
          {movie.reviews.length === 0 ? (
            <p className="text-muted-foreground text-sm">—</p>
          ) : (
            <ul className="space-y-1">
              {movie.reviews.map((review) => (
                <li key={review.id} className="border-b text-sm last:border-none">
                  <blockquote className="font-medium">
                    <p>{review.text}</p>
                  </blockquote>
                  <p className="text-muted-foreground">— {review.author}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
