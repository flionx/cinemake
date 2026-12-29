"use client";

import { cn } from "cn";
import { ChevronDown, MessageCircle, ThumbsUp } from "lucide-react";
import { TableCell, TableRow } from "@/shared/ui/table";
import { TrailerPlayer } from "@/features/trailer";
import type { SupportedLocale } from "@/shared/config/locales";
import type { Movie } from "@/entities/movie";
import { t } from "@/shared/i18n";

interface MovieTableRowProps {
  movie: Movie;
  locale: SupportedLocale;
  isOpen: boolean;
  onToggle: () => void;
}

export function MovieTableRow({ movie, locale, isOpen, onToggle }: MovieTableRowProps) {
  return (
    <>
      <TableRow className="cursor-pointer" onClick={onToggle}>
        <TableCell>
          <ChevronDown className={cn("size-4 transition-transform", isOpen && "-rotate-180")} />
        </TableCell>
        <TableCell className="text-muted-foreground px-1.5">{movie.id}</TableCell>
        <TableCell className="truncate font-medium">{movie.title}</TableCell>
        <TableCell className="hidden truncate sm:table-cell">{movie.actors.join(", ")}</TableCell>
        <TableCell className="truncate">{movie.genre}</TableCell>
        <TableCell className="px-1.5 sm:px-2">{movie.year}</TableCell>
      </TableRow>
      {isOpen && (
        <TableRow className="bg-muted/40 hover:bg-muted/40">
          <TableCell colSpan={6} className="p-0">
            <MovieContent movie={movie} locale={locale} />
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

type MovieContentProps = Pick<MovieTableRowProps, "movie" | "locale">;

function MovieContent({ movie, locale }: MovieContentProps) {
  return (
    <div className="grid gap-6 p-4 md:grid-cols-[2fr_3fr]">
      <div className="min-w-0 space-y-2">
        <TrailerPlayer movie={movie} locale={locale} />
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

      <div className="min-w-0 space-y-2 text-wrap">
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
