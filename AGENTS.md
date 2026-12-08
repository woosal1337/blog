# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project Overview

This is the personal portfolio and blog for `chele.bi`, built with Next.js 14 App Router, React 18, TypeScript, MDX, Tailwind CSS, and Biome. A static export deploys to Cloudflare Workers through the GitHub Actions workflow `.github/workflows/deploy-cloudflare.yml`.

Use the existing design system and content patterns before adding new abstractions. Keep changes small and boring unless the task explicitly asks for a redesign or broader refactor.

## Commands

- `bun dev`, start the local dev server.
- `bun run build`, run the production build.
- `bun run check`, run Biome lint and format with auto-fix.
- `bun run lint`, run Next.js lint.

Package manager is Bun. Runtime requires Node `>=20`.

## Architecture

- `app/layout.tsx`, root layout. Wraps the app in providers and loads the site analytics from `lib/analytics.ts`.
- `app/(website)/`, main website route group, including the homepage, blog, projects, and about routes.
- `components/ds/`, local design-system primitives. Prefer these before creating new UI components.
- `components/blocks/`, domain-specific blocks such as the post head, the episode blocks, the book shelf and the stamps.
- `components/ui/`, shadcn/ui-style primitives backed by Radix where applicable.
- `components/providers/`, app providers, including theme support via `next-themes`.
- `data/`, static data files.
- `lib/utils.tsx`, shared `cn()` helper plus central site content data such as navigation, career timeline, changelog entries, and projects.
- `mdx-components.tsx`, custom MDX component overrides.

## Conventions

- Path alias `@/*` maps to the project root.
- Biome is the formatter and linter. Do not introduce Prettier or ESLint configuration unless explicitly requested.
- Page and source extensions are `.mdx`, `.ts`, and `.tsx`.
- MDX uses the experimental Rust compiler with `remark-gfm`.
- Theme support uses the `class` strategy through `next-themes`, defaulting to `system`.
- CSS variables store RGB triplets consumed as `rgb(var(--x) / <alpha>)` in Tailwind.
- The site is dark-only; the light palette mirrors the dark one.
- UI components follow shadcn/ui and Radix patterns. Config lives in `components.json`.
- Import design-system primitives directly from their files. Do not add barrel files unless asked.
- `reactStrictMode` is currently `false` in `next.config.mjs`.

## Design

The site is a light-only typewriter system:

- All text has one style: Courier New, with Courier Prime as the web font for a device that does not have Courier New.
- Uppercase and indents make the hierarchy. Do not add a second text size or a second weight for a heading.
- Space is a multiple of one character (`1u`) or one line (`1l`). Images have no radius, no border and no shadow.
- The name in the header comes from `WORDMARK` in `components/ds/wordmark.tsx`.
- Use the three page types before you make a new layout: the list page, the detail page and the text page.

## Animation

Prefer CSS for animation and interaction:

- A link changes its color on hover, and its glyph blinks.
- A sheet moves in with `0.24s cubic-bezier(0, 0, 0.58, 1)`.
- A page change has no transition. Filtering is instant.
- `framer-motion` remains only for legacy components that no page uses: polaroids, number ticker, contribution graph, and GitHub stars.
- Do not reintroduce GSAP or animejs.

## SEO

SEO files are generated from:

- `app/robots.ts`
- `app/sitemap.ts`

OpenGraph and Twitter metadata live in the root layout and route metadata.

## Working Rules

- Read the touched code path before editing.
- Reuse local primitives and helpers first.
- Keep diffs focused on the user request.
- Do not refactor unrelated files.
- Do not overwrite user changes.
- For non-trivial logic, leave one runnable check behind when feasible.
- For visual work, verify responsive behavior and avoid text overflow.
