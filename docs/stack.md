# Stack

The site is older than the predefined web stack of the foundation template, so some tools differ from it. This file records what the site uses on 2026-12-22. `package.json` and `bun.lock` hold the exact versions.

| Part | Choice | Reason or difference |
| --- | --- | --- |
| Runtime | Node.js, major version in `.nvmrc` | |
| Package manager | Bun 1.4 | |
| Framework | Next.js 15.5, App Router | A static export for Cloudflare Workers. `mdxRs` is off, because `rehype-pretty-code` needs the JavaScript compiler. |
| Language | TypeScript 5, strict | |
| UI | React 19.3, Tailwind CSS 3, Radix, shadcn/ui patterns | |
| Content | MDX with `remark-gfm` and `rehype-pretty-code` | The posts live beside their routes. |
| Format and lint | Biome 1.9 | One tool for both, in place of ESLint and Prettier. |
| Unused code | knip 6.57, through `bunx` | |
| Tests | Scripts with `node:assert`, run by Bun | |
| Hosting | Cloudflare Workers static assets, `wrangler.jsonc` | |

## Build modes

- `STATIC_EXPORT=1 bun run build` writes the site to `out/`. This is what Cloudflare serves.
- `bun run build` without the variable builds the same pages for a Node server.
- `NEXT_DIST_DIR` moves the build folder of a Node build. In an export it moves the output folder instead, and Next.js still builds in `.next`.
