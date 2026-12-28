"use client";

import { useState } from "react";
import { cn } from "cn";
import { ChevronDown, MessageCircle, Play, ThumbsUp } from "lucide-react";
import type { SupportedLocale } from "@/shared/config/locales";
import type { Movie } from "@/entities/movie";
import { t } from "@/shared/i18n";

interface MovieGalleryCardProps {
  movie: Movie;
  locale: SupportedLocale;
}

export function MovieGalleryCard({ movie, locale }: MovieGalleryCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-card text-card-foreground flex flex-col overflow-hidden rounded-md border md:flex-row">
      <div className="aspect-video w-full shrink-0 space-y-2 md:aspect-auto md:w-80 lg:w-70">
        <div className="relative aspect-video overflow-hidden rounded-md">
          <div className="absolute inset-0 bg-linear-to-b from-neutral-800 via-neutral-900 to-black" />
          <div className="relative flex h-full flex-col items-center justify-center px-6 text-center text-white">
            <div className="text-xl font-bold tracking-tight">{movie.title}</div>
            <div className="mt-1 text-xs text-neutral-400">{movie.year}</div>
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
          <div className="absolute top-2 left-2 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-xs text-white/80">
            #{movie.id}
          </div>
        </div>

        {open && (
          <div className="flex justify-center gap-2">
            <div className="bg-primary/80 text-accent flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs">
              <span className="font-bold">{movie.likes}</span>
              <ThumbsUp className="size-3" />
            </div>
            <div className="bg-primary/80 text-accent flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs">
              <span className="font-bold">{movie.reviews.length}</span>
              <MessageCircle className="size-3" />
            </div>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div
          onClick={() => setOpen((v) => !v)}
          className="hover:bg-muted/50 flex cursor-pointer items-start justify-between gap-4 p-5.5"
        >
          <div className="min-w-0 space-y-2">
            <h3 className="truncate text-base font-semibold lg:text-lg">{movie.title}</h3>
            <p className="text-sm">
              {t("genre", locale)}: <span className="text-muted-foreground">{movie.genre}</span>
            </p>
            <p className="text-sm">
              {t("year", locale)}: <span className="text-muted-foreground">{movie.year}</span>
            </p>
            <div className="line-clamp-2 text-sm">
              {t("actors", locale)}:{" "}
              <span className="text-muted-foreground">{movie.actors.join(", ")}</span>
            </div>
          </div>
          <ChevronDown
            className={cn(
              "text-muted-foreground size-4 shrink-0 transition-transform",
              open && "-rotate-180"
            )}
          />
        </div>

        {open && (
          <div className="space-y-3 border-t p-4 text-sm">
            <div className="space-y-1">
              <div>
                <span className="text-muted-foreground">{t("director", locale)}: </span>
                {movie.director}
              </div>
              <div>
                <span className="text-muted-foreground">{t("duration", locale)}: </span>
                {movie.duration} {t("minutes", locale)}
              </div>
            </div>

            <div>
              <h4 className="font-medium">
                {t("reviews", locale)} ({movie.reviews.length})
              </h4>
              {movie.reviews.length === 0 ? (
                <p className="text-muted-foreground">—</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {movie.reviews.map((review) => (
                    <li
                      key={review.id}
                      className="border-b pb-1 text-xs last:border-none last:pb-0"
                    >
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
        )}
      </div>
    </div>
  );
}
