"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SquareTextAlignMiddleLeft, TableProperties } from "lucide-react";
import { useDebouncedValue } from "@/shared/lib/use-debounced-value";
import { Toolbar, type ToolbarValues } from "@/features/movie-controls";
import { ToggleTheme } from "@/features/toggle-theme";
import { AppPagination } from "@/shared/ui/app-pagination";
import { MovieTable } from "@/features/movie-table";
import { MovieGallery } from "@/features/movie-gallery";
import { fetchMovies } from "@/shared/api/movies";
import { DEFAULT_LOCALE } from "@/shared/config/locales";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { t } from "@/shared/i18n";

type ViewMode = "table" | "gallery";

export default function Home() {
  const [params, setParams] = useState<ToolbarValues>({
    locale: DEFAULT_LOCALE,
    seed: "cinemake",
    avgLikes: 4.5,
    avgReviews: 2.5
  });

  const [page, setPage] = useState(1);
  const [view, setView] = useState<ViewMode>("table");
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
    <main className="container mx-auto p-4 pt-0">
      <Tabs value={view} onValueChange={(v) => setView(v as ViewMode)}>
        <div className="bg-background sticky top-0 z-10 space-y-6 rounded-b-sm py-4 transition-colors">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Cinemake</h1>
            <ToggleTheme locale={params.locale} />
          </div>
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
            <Toolbar values={params} onChange={handleChangeParams} />

            <TabsList>
              <TabsTrigger
                value="table"
                title={t("table", params.locale)}
                className="cursor-pointer"
              >
                <TableProperties />
                {t("table", params.locale)}
              </TabsTrigger>
              <TabsTrigger
                value="gallery"
                title={t("gallery", params.locale)}
                className="cursor-pointer"
              >
                <SquareTextAlignMiddleLeft />
                {t("gallery", params.locale)}
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="table" className="space-y-4">
          {isLoading && <p className="text-muted-foreground">{t("loading", params.locale)}</p>}
          {isError && <p className="text-destructive">{t("error", params.locale)}</p>}
          {data && (
            <>
              <MovieTable movies={data.movies} locale={params.locale} />
              <AppPagination page={page} onPageChange={setPage} locale={params.locale} />
            </>
          )}
        </TabsContent>

        <TabsContent value="gallery">
          <MovieGallery
            locale={params.locale}
            seed={debouncedSeed}
            avgLikes={debouncedLikes}
            avgReviews={debouncedReviews}
          />
        </TabsContent>
      </Tabs>
    </main>
  );
}
