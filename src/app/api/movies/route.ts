import { NextResponse, type NextRequest } from "next/server";
import { fakerDE, fakerEN, fakerUK } from "@faker-js/faker";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type SupportedLocale } from "@/shared/config/locales";
import { createPagePrng, seedToInt32 } from "@/shared/lib/seed";
import { parseNumber, parseRange } from "@/shared/lib/parse";
import { roundRandom } from "@/shared/lib/round-random";
import {
  generateGenre,
  generateMovieReviews,
  generateTitle,
  generateTrailerParams,
  type Movie
} from "@/entities/movie";
import { getTrailerLocaleData } from "@/shared/lib/trailer-locales";

const PAGE_SIZE = 10;

function getFaker(locale: SupportedLocale) {
  switch (locale) {
    case "de":
      return fakerDE;
    case "uk":
      return fakerUK;
    default:
      return fakerEN;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const seed = searchParams.get("seed") ?? "default-seed";
  const pageParam = searchParams.get("page") ?? "1";
  const localeParam = searchParams.get("locale") ?? DEFAULT_LOCALE;

  const page = Math.max(1, Math.trunc(parseNumber(pageParam, 1)));
  const avgLikes = parseRange(searchParams.get("avgLikes"), 4.5);
  const avgReviews = parseRange(searchParams.get("avgReviews"), 2.5);
  const locale = SUPPORTED_LOCALES.includes(localeParam as SupportedLocale)
    ? (localeParam as SupportedLocale)
    : DEFAULT_LOCALE;

  const faker = getFaker(locale);
  const localeData = await getTrailerLocaleData(locale);

  const movies: Movie[] = [];
  const usedTitles = new Set<string>();
  const usedFirstClipIds: string[] = [];

  for (let i = 0; i < PAGE_SIZE; i++) {
    const index = (page - 1) * PAGE_SIZE + i + 1;

    const moviePrng = createPagePrng(seed, index);
    faker.seed(seedToInt32(seed, `movie:${index}`));

    let title = generateTitle(moviePrng, localeData);
    let titleAttempt = 0;
    while (usedTitles.has(title) && titleAttempt < 30) {
      const retryPrng = createPagePrng(seed, `title-retry:${index}:${titleAttempt}`);
      title = generateTitle(retryPrng, localeData);
      titleAttempt++;
    }
    usedTitles.add(title);

    const actorsCount = faker.number.int({ min: 2, max: 4 });
    const actors = Array.from({ length: actorsCount }, () => faker.person.fullName());
    const director = faker.person.fullName();
    const duration = faker.number.int({ min: 80, max: 180 });
    const year = faker.number.int({ min: 1970, max: 2026 });
    const genre = generateGenre(moviePrng, localeData);

    const likesPrng = createPagePrng(seed, `likes:${index}`);
    const likes = roundRandom(avgLikes, likesPrng);

    const reviewsPrng = createPagePrng(seed, `reviews:${index}`);
    const reviewsCount = roundRandom(avgReviews, reviewsPrng);
    faker.seed(seedToInt32(seed, `reviews:${index}`));

    const reviews = generateMovieReviews(reviewsPrng, localeData, genre, reviewsCount, () =>
      faker.person.fullName()
    );

    const trailer = await generateTrailerParams({
      seed,
      index,
      title,
      actor: actors[0],
      locale,
      usedFirstClipIds
    });
    if (trailer.clips[0]) usedFirstClipIds.push(trailer.clips[0].videoId);

    movies.push({
      id: index,
      title,
      actors,
      director,
      duration,
      year,
      genre,
      trailer,
      likes,
      reviews
    });
  }

  return NextResponse.json({ movies, page, pageSize: PAGE_SIZE });
}
