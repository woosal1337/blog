# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio/blog website for chele.bi, built with Next.js 14 (App Router) and deployed to Cloudflare Workers as a static export (`STATIC_EXPORT=1 bun run build`, workflow `.github/workflows/deploy-cloudflare.yml`). Uses MDX for content pages, Tailwind CSS for styling, and Biome for linting/formatting.

## Commands

- `bun dev` — start dev server
- `bun run build` — production build
- `bun run check` — run Biome linter and formatter with auto-fix (`biome check --write .`)
- `bun run lint` — run Next.js lint

Package manager is **Bun**. Runtime requires Node >= 20.

## Architecture

- **`app/layout.tsx`** — Root layout wraps everything in ThemeProvider and TooltipProvider, plus the site analytics from `lib/analytics.ts`.
- **`app/(website)/`** — Main route group: home (`page.tsx`), blog, projects, videos, about. The website layout sets site-wide metadata.
- **`app/(website)/videos/`** — YouTube episodes. Each episode is `(episode)/<slug>/page.mdx` with an exported `meta` (video id, chapters, sources, kit), discovered by `lib/videos.ts` the way `lib/blog.ts` discovers posts. `[slug]/kit/[...file]` renders the episode's kit — the files under the repo-root `videos/<dir>/` folder that the YouTube description links to — as pages at build time via `next-mdx-remote`. Keep `videos/` as the single source of truth; the published description URL points at it.
- **`components/`** — organized into `ds/` (design-system primitives), `blocks/` (domain-specific: post head, episode blocks, book shelf, stamps), `ui/` (shadcn/ui primitives), `hooks/`, and `providers/` (theme provider wrapping `next-themes`).
- **`data/`** — static data files (`books.ts`).
- **`lib/utils.tsx`** — `cn()` class merge helper, navigation items, career timeline, changelog entries, and project definitions. This is the central data file for site content.
- **`mdx-components.tsx`** — custom MDX overrides (responsive images via `next/image`, external link icons).

## Key Conventions

- Path alias: `@/*` maps to project root.
- Light-only typewriter design system. All text has one style: Courier New, with Courier Prime as the web font for a device that does not have Courier New. The size is 13px/16px from 768px, and 14px/18px on a phone. Uppercase and indents make the hierarchy.
- Space sits on a grid. Horizontal space is a multiple of one character (`--u`, Tailwind `1u` to `8u`). Vertical space is a multiple of one line (`--lh`, Tailwind `1l` to `6l`). `--pad` and `--pad-wide` are the two page paddings.
- The name in the header and the footer comes from one constant, `WORDMARK` in `components/ds/wordmark.tsx`. It uses the serif face Libre Caslon Display.
- Three page types: the list page (`FilterGrid`, `Tile`), the detail page (`.detail` in `globals.css`: media in the left half, text in the right half), and the text page (`TextPage`: side column, center column).
- CSS variables hold RGB triplets consumed as `rgb(var(--x) / <alpha>)` in Tailwind. The theme is forced to `light` in `app/layout.tsx`. No radius, no shadow, no gradient.
- Reusable primitives live in `components/ds/` (direct file imports, no barrel). Compose these before inventing new components.
- UI components follow shadcn/ui patterns with Radix UI primitives. Config in `components.json`.
- Biome is used instead of ESLint/Prettier. Notable disabled rules: `noNonNullAssertion`, `noForEach`, `noArrayIndexKey`, `noSvgWithoutTitle`, `useButtonType`.
- Page extensions: `.mdx`, `.ts`, `.tsx` — MDX uses experimental Rust compiler (`mdxRs: true`) with `remark-gfm`.
- `reactStrictMode` is **false** in `next.config.mjs`.

## Animation Approach

Motion is small. A link changes its color on hover, and its glyph blinks (`0.6s step-end`). A sheet moves in with `0.24s cubic-bezier(0, 0, 0.58, 1)`. An image fades in. A page change has no transition, and filtering is instant.

- **CSS only** for hovers, the glyph blink, the image fade and the tile rows (scroll-snap). The sheets use Radix Dialog with `tailwindcss-animate`.
- **framer-motion** survives only in kept legacy components that no page uses: polaroids, number ticker, contribution graph, github stars.
- GSAP and animejs were removed from the project.

## SEO

`app/robots.ts` and `app/sitemap.ts` generate SEO files. OpenGraph and Twitter metadata configured in root layout.
