<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://works-media.chele.bi/site/contour-logo/contour-logo-white.svg">
    <img src="https://works-media.chele.bi/site/contour-logo/contour-logo-black.svg" width="128" alt="chele.bi">
  </picture>
</p>

# chele.bi

Personal blog and portfolio of [Ege Vusal Chelebi](https://www.chele.bi) ([@woosal1337](https://x.com/woosal1337)).

A dark, editorial personal site — writing, projects, and a reading shelf — built with Next.js 14 (App Router), MDX, Tailwind CSS, and Biome, deployed to Cloudflare Workers as a static export.

## Highlights

- Editorial dark theme: Geist Sans for reading, Geist Mono for code, hairline borders, one motion curve.
- MDX blog with a left-rail table of contents, callouts, and per-post chrome.
- Post banners generated from the title — a deterministic contour mark (`lib/contour.ts`), no manual cover images.
- Liquid-glass circular controls and frosted-glass tags.
- A single contour identity mark drives the logo and the post icons. The favicons show the marker avatar.

## Stack

- Next.js 14 (App Router), React 18, TypeScript
- MDX posts colocated under `app/(website)/blog/(post)/[slug]/page.mdx`
- Tailwind CSS with a token layer in `app/globals.css` (dark, editorial)
- Reusable design-system primitives in `components/ds/`, domain blocks in `components/blocks/`
- Biome for linting and formatting

## Local setup

```bash
bun install
bun dev
```

Requires Node >= 20 and Bun. No environment variables required.

## Commands

- `bun dev` — dev server
- `bun run build` — production build
- `bun run check` — Biome lint and format with auto-fix
- `python3 tools/quality.py check` — every gate that CI runs, listed in [the quality gates](docs/quality.md)

## Credits

The [My Tesla](https://github.com/woosal1337/my-tesla/blob/main/docs/images/logo.svg), [TRDS](https://trds.chele.bi/varliklar/kiris-isaret.svg), and [ade](https://github.com/woosal1337/ade/blob/main/site/app/icon.svg) card marks follow their project identities. The Knap Templates mark is an original folded-page design. The index card uses the square project icon.

The background grain is a static texture from `tools/generate-grain.ts`.

The earlier ASCII components in `components/blocks/ascii/` remain from [cobanov/soft-club-ui](https://github.com/cobanov/soft-club-ui) (MIT). The table-of-contents marker geometry follows [ncdai's LineNav](https://chanhdai.com/components/line-nav).

## License

Code is MIT. Blog content and images are all rights reserved. See [LICENSE](LICENSE).
