import { NextResponse, type NextRequest } from "next/server";
import { fakerDE, fakerEN, fakerUK } from "@faker-js/faker";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type SupportedLocale } from "@/shared/config/locales";
import { createPagePrng, seedToInt32 } from "@/shared/lib/seed";
import { parseNumber, parseRange } from "@/shared/lib/parse";
import { roundRandom } from "@/shared/lib/round-random";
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
    : "en";

  const faker = getFaker(locale);

  const movies: Movie[] = [];

  for (let i = 0; i < PAGE_SIZE; i++) {
    const index = (page - 1) * PAGE_SIZE + i + 1;
    const prng = createPagePrng(seed, index);

    const numericSeed = seedToInt32(seed, `movie:${index}`);
    faker.seed(numericSeed);

    const title = faker.company.name();
    const actorsCount = faker.number.int({ min: 2, max: 4 });
    const actors = Array.from({ length: actorsCount }, () => faker.person.fullName());
    const director = faker.person.fullName();
    const duration = faker.number.int({ min: 80, max: 180 });
    const year = faker.number.int({ min: 1970, max: 2026 });
    const genre = faker.book.genre();
    const likes = roundRandom(avgLikes, prng);

    const reviewsCount = roundRandom(avgReviews, prng);
    const reviews: Review[] = Array.from({ length: reviewsCount }, (_, ri) => ({
      id: ri + 1,
      author: faker.person.fullName(),
      text: faker.lorem.sentence()
    }));

    movies.push({
      id: index,
      title,
      actors,
      director,
      duration,
      year,
      genre,
      trailer: { seed: `${seed}:${index}` },
      likes,
      reviews
    });
  }

  return NextResponse.json({ movies, page, pageSize: PAGE_SIZE });
}
