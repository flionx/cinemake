# Cinemake

A seed-driven generator for fake movie catalogs-complete with procedural canvas trailers and synthesized audio—with localization in English, German, and Ukrainian. Built with Next.js, TypeScript, Tailwind CSS, and TanStack Query.

**Live demo:** https://cinemake-flionx.vercel.app/

## Features

- Deterministic generation by seed with independent controls for likes, reviews, and locale.- Switch between a responsive table view and an infinite-scrolling gallery view with expandable details.
- Canvas trailer player with freeze frame poster and synthesized Web Audio API soundtrack.
- Light / dark theme toggle

## Stack

| Area            | Tools                       |
| --------------- | --------------------------- |
| Framework       | Next.js 16, React 19        |
| Language        | TypeScript                  |
| Styling         | Tailwind CSS 4, shadcn/ui   |
| Infinite scroll | react-intersection-observer |
| Data            | @faker-js/faker             |
| PRNG            | seedrandom                  |

## Getting started

### Prerequisites

Node.js 22+, pnpm (version pinned in `package.json` via `packageManager`)

### Installation

```bash
git clone https://github.com/flionx/cinemake.git
cd cinemake
pnpm install
pnpm dev
```

### Scripts

| Command          | Description              |
| ---------------- | ------------------------ |
| `pnpm dev`       | Start the dev server     |
| `pnpm build`     | Production build         |
| `pnpm start`     | Run the production build |
| `pnpm format`    | Run prettier             |
| `pnpm lint`      | Run ESLint               |
| `pnpm typecheck` | Run TypeScript check     |

## Architecture

The code follows a [Feature-Sliced Design](https://feature-sliced.design) layout. `src/app` holds only Next.js routes.

```
src/
  app/        Next.js routes, layout, and providers
  features/   movie-controls, movie-gallery, movie-table, trailer
  entities/   movie
  shared/     ui kit, api, config, i18n, lib
```

## License

This project is licensed under the [MIT License](./LICENSE).
