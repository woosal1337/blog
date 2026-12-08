<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/contour-logo/contour-logo-white.svg">
    <img src="public/contour-logo/contour-logo-black.svg" width="128" alt="chele.bi">
  </picture>
</p>

# chele.bi

Personal blog and portfolio of [Ege Vusal Chelebi](https://www.chele.bi) ([@woosal1337](https://x.com/woosal1337)).

A light, typewriter-set personal site — writing, projects, and a reading shelf — built with Next.js 14 (App Router), MDX, Tailwind CSS, and Biome, deployed to Cloudflare Workers as a static export.

## Highlights

- One text style: Courier New, with Courier Prime as the web font. Space sits on a grid of characters and lines.
- MDX blog: each post shows its cover in the left half, and its sections as lettered links.
- Post banners generated from the title — a deterministic contour mark (`lib/contour.ts`), no manual cover images.
- A menu sheet with search, and a detail page for each post, episode and person.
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

## Credits

The [My Tesla](https://github.com/woosal1337/my-tesla/blob/main/docs/images/logo.svg), [TRDS](https://trds.chele.bi/varliklar/kiris-isaret.svg), and [ade](https://github.com/woosal1337/ade/blob/main/site/app/icon.svg) card marks follow their project identities. The Knap Templates mark is an original folded-page design. The index card uses the square project icon.

The animated line studies in `components/blocks/shape-study.tsx` use original geometry inspired by [Book of Shapes](https://bookofshapes.com/). Each page has its own composition. The 48-second loop repeats automatically without controls. Reduced motion shows a static view. The renderer groups strokes, scales curve detail to the width, and draws at 20 frames per second. The background grain uses a static texture. Run `bun tools/check-shape-studies.ts` to check loop continuity and canvas bounds.

The earlier ASCII components in `components/blocks/ascii/` remain from [cobanov/soft-club-ui](https://github.com/cobanov/soft-club-ui) (MIT). The table-of-contents marker geometry follows [ncdai's LineNav](https://chanhdai.com/components/line-nav).

## License

Code is MIT. Blog content and images are all rights reserved. See [LICENSE](LICENSE).
