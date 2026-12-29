"use client";

import { cn } from "cn";
import { ChevronDown, MessageCircle, ThumbsUp } from "lucide-react";
import { TrailerPlayer } from "@/features/trailer";
import type { SupportedLocale } from "@/shared/config/locales";
import type { Movie } from "@/entities/movie";
import { t } from "@/shared/i18n";

interface MovieGalleryCardProps {
  movie: Movie;
  locale: SupportedLocale;
  isOpen: boolean;
  onToggle: () => void;
}

export function MovieGalleryCard({ movie, locale, isOpen, onToggle }: MovieGalleryCardProps) {
  return (
    <div className="bg-card text-card-foreground flex flex-col overflow-hidden rounded-md border md:flex-row">
      <div className="w-full shrink-0 space-y-2 md:w-96 lg:w-110 xl:w-130">
        <div className="aspect-video w-full">
          <TrailerPlayer movie={movie} locale={locale} />
        </div>

        {isOpen && (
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
          onClick={onToggle}
          className={cn(
            "hover:bg-muted/50 flex h-full cursor-pointer items-center justify-between gap-4 p-3 sm:p-6",
            isOpen && "items-start"
          )}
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
              isOpen && "-rotate-180"
            )}
          />
        </div>

        {isOpen && (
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
