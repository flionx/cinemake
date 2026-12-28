import type { Movie } from "@/entities/movie";
import type { SupportedLocale } from "../config/locales";

export interface MoviesResponse {
  movies: Movie[];
  page: number;
  pageSize: number;
}

export interface MoviesRequest {
  seed: string;
  page: number;
  locale: SupportedLocale;
  avgLikes: number;
  avgReviews: number;
}

export async function fetchMovies(params: MoviesRequest): Promise<MoviesResponse> {
  const searchParams = new URLSearchParams({
    seed: params.seed,
    page: String(params.page),
    locale: params.locale,
    avgLikes: String(params.avgLikes),
    avgReviews: String(params.avgReviews)
  });

  const res = await fetch(`/api/movies?${searchParams.toString()}`);
  if (!res.ok) throw new Error(`Movies fetch failed: ${res.status}`);
  return res.json();
}
