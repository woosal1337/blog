# Site media

The pictures of the site are in Cloudflare R2, not in Git. They are in the bucket `works-media`, below the prefix `site/`. `data/site-media.json` lists each file. The media of the Lab works is in the same bucket, and `tools/works/README.md` describes it.

## Use a picture

```ts
import { siteMedia } from "@/lib/site-media";

const cover = siteMedia("/books/cosmos.png");
```

`siteMedia()` gives the address of the file on the media host. It stops the build if the list does not have the file.

## Add or replace a picture

1. Choose the address, for example `books/new-book.png`.
2. Upload the file. The command needs `rclone` with a remote named `r2`. The remote can come from `RCLONE_CONFIG_R2_*` variables.

   ```sh
   bun tools/site-media/push.ts books/new-book.png ~/covers/new-book.png
   ```

   The command refuses an address that the list already has. Give `--replace` to replace that file.

3. Commit `data/site-media.json` and `public/_redirects`. The command changes both.

The command copies the file to `works-media` and to `works-originals`. An upload to `works-media` is public at once. When you replace a file, the copy in `works-originals` moves to the folder `replaced/` of that bucket first.

The media host keeps a file for one hour in the browser. After you replace a file with the same address, a visitor can see the old one for that time. Add `?v=2` to the address in the code for a change that must show at once.

## The old addresses

Each file had an address on the site before, such as `/books/cosmos.png`. The upload command writes one line for each file into `public/_redirects`, and `next.config.mjs` makes the same redirects from the list. So an old address leads to the media host with status 308.

## What a picture on the media host cannot do

The bucket sends no CORS header. So the browser cannot use such a picture as a CSS mask, draw it into a canvas and read it back, or load it with `fetch`. Download the file at build time instead, with `fetchMedia()` from `lib/works-media.ts`, and put the result into the page. `lib/contour-logo.ts` and the `Misuse` block do this.

Markup from the bucket goes into the page as raw HTML only after a hash check. `lib/contour-logo.ts` holds the SHA-256 of the contour logo and stops the build when the file differs. Change that hash in the same commit as a new logo.

## Local development

Without `WORKS_MEDIA_URL`, the site reads `/works-media` from a local server on port 3061, as `tools/works/README.md` describes. The build and the tests need the network, because they download pictures from the media host.

## What stays in the repository

- `public/fonts/`, because the share cards read them at build time.
- `public/sounds/` and `public/embed/`. They are not pictures.
- `tools/chrome-contour/env.jpg`, the light map of the render tools.
