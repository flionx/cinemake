"use client";

import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import { MovieGalleryCard } from "./movie-gallery-card";
import { fetchMovies, type MoviesRequest } from "@/shared/api/movies";
import { t } from "@/shared/i18n";

type MovieGalleryProps = Pick<MoviesRequest, "locale" | "seed" | "avgLikes" | "avgReviews">;
export function MovieGallery({ locale, seed, avgLikes, avgReviews }: MovieGalleryProps) {
  const [openId, setOpenId] = useState<number | null>(null);

  const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useInfiniteQuery({
      queryKey: ["movies-gallery", { locale, seed, avgLikes, avgReviews }],
      queryFn: ({ pageParam }) =>
        fetchMovies({ locale, seed, avgLikes, avgReviews, page: pageParam }),
      initialPageParam: 1,
      getNextPageParam: (lastPage) => lastPage.page + 1
    });

  const { ref: monitorRef, inView } = useInView({ rootMargin: "200px" });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const key = `${seed}:${locale}:${avgLikes}:${avgReviews}`;
  const prevKey = useRef(key);

  useEffect(() => {
    if (prevKey.current !== key) {
      prevKey.current = key;
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [key]);

  if (isLoading) return <p className="text-muted-foreground">{t("loading", locale)}...</p>;
  if (isError) return <p className="text-destructive">{t("error", locale)}</p>;

  const movies = data?.pages.flatMap((page) => page.movies) ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div className="flex flex-col gap-4">
        {movies.map((movie) => (
          <MovieGalleryCard
            key={movie.id}
            movie={movie}
            locale={locale}
            isOpen={openId === movie.id}
            onToggle={() => setOpenId((prev) => (prev === movie.id ? null : movie.id))}
          />
        ))}
      </div>

      <div ref={monitorRef} className="flex justify-center py-4">
        {isFetchingNextPage && (
          <p className="text-muted-foreground text-sm">{t("loading", locale)}</p>
        )}
      </div>
    </div>
  );
}
