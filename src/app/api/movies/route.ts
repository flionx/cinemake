import { NextResponse, type NextRequest } from "next/server";
import { fakerDE, fakerEN, fakerUK } from "@faker-js/faker";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, SupportedLocale } from "@/shared/config/locales";
import { createPagePrng } from "@/shared/lib/seed";
import type { Movie, Review } from "@/entities/movie";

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

function roundRandom(avg: number, prng: () => number) {
  if (avg <= 0) return 0;
  if (avg >= 10) return 10;
  const int = Math.floor(avg);
  const part = avg - int;
  return int + (prng() < part ? 1 : 0);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const seed = searchParams.get("seed") ?? "default-seed";
  const pageParam = searchParams.get("page") ?? "1";
  const localeParam = searchParams.get("locale") ?? DEFAULT_LOCALE;
  const likesParam = searchParams.get("avgLikes") ?? "4.5";
  const reviewsParam = searchParams.get("avgReviews") ?? "2.5";

  const page = Math.max(1, parseInt(pageParam, 10));
  const locale = SUPPORTED_LOCALES.includes(localeParam as SupportedLocale)
    ? (localeParam as SupportedLocale)
    : "en";
  const likesAvg = Math.min(10, Math.max(0, parseFloat(likesParam)));
  const reviewsAvg = Math.min(10, Math.max(0, parseFloat(reviewsParam)));

  const faker = getFaker(locale);

  const movies: Movie[] = [];

  for (let i = 0; i < PAGE_SIZE; i++) {
    const index = (page - 1) * PAGE_SIZE + i + 1;

    const prng = createPagePrng(seed, index);
    const title = faker.company.name();
    const actors = Array.from({ length: 3 }, () => faker.person.fullName());
    const year = faker.number.int({ min: 1970, max: 2026 });
    const genre = faker.book.genre();
    const likes = roundRandom(likesAvg, prng);

    const reviewsCount = roundRandom(reviewsAvg, prng);
    const reviews: Review[] = Array.from({ length: reviewsCount }, (_, ri) => ({
      id: ri + 1,
      author: faker.person.fullName(),
      text: faker.lorem.sentence()
    }));

    movies.push({
      id: index,
      title,
      actors,
      year,
      genre,
      trailer: { seed: `${seed}:${index}` },
      likes,
      reviews
    });
  }

  return NextResponse.json({ movies, page, pageSize: PAGE_SIZE });
}
