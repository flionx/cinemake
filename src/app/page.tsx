"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/shared/lib/use-debounced-value";
import { Toolbar, ToolbarValues } from "@/features/movie-controls";
import { AppPagination } from "@/shared/ui/app-pagination";
import { MovieTable } from "@/features/movie-table";
import { fetchMovies } from "@/shared/api/movies";
import { DEFAULT_LOCALE } from "@/shared/config/locales";
import { t } from "@/shared/i18n";

export default function Home() {
  const [params, setParams] = useState<ToolbarValues>({
    locale: DEFAULT_LOCALE,
    seed: "cinemake",
    avgLikes: 4.5,
    avgReviews: 2.5
  });

  const [page, setPage] = useState(1);
  const debouncedSeed = useDebouncedValue(params.seed, 300);
  const debouncedLikes = useDebouncedValue(params.avgLikes, 300);
  const debouncedReviews = useDebouncedValue(params.avgReviews, 300);

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "movies",
      {
        seed: debouncedSeed,
        avgLikes: debouncedLikes,
        avgReviews: debouncedReviews,
        locale: params.locale,
        page
      }
    ],
    queryFn: () =>
      fetchMovies({
        seed: debouncedSeed,
        avgLikes: debouncedLikes,
        avgReviews: debouncedReviews,
        locale: params.locale,
        page
      }),
    placeholderData: (prevData) => prevData
  });

  const handleChangeParams = (newParams: ToolbarValues) => {
    setParams(newParams);
    setPage(1);
  };

  return (
    <main className="container mx-auto space-y-6 p-4">
      <h1 className="text-2xl font-bold tracking-tight">Cinemake</h1>
      <Toolbar values={params} onChange={handleChangeParams} />

      {isLoading && <p className="text-muted-foreground">{t("loading", params.locale)}...</p>}
      {isError && <p className="text-destructive">{t("error", params.locale)}</p>}
      {data && (
        <>
          <MovieTable movies={data.movies} locale={params.locale} />
          <AppPagination page={data.page} onPageChange={setPage} locale={params.locale} />
        </>
      )}
    </main>
  );
}
