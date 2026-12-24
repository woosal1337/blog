# 0002: Keep the site pictures in R2

Date: 2026-12-25

## Context

The repository held 168 pictures in `public/`, 19 MB. The Lab works already read their media from the R2 bucket `works-media`. The owner asked for one place for all media.

## Decision

Move each picture of `public/` to the bucket `works-media`, below the prefix `site/`, with the same path and the same bytes.

- `data/site-media.json` lists the files. `siteMedia()` in `lib/site-media.ts` gives the address and stops the build for a file that the list does not have.
- Each old address answers with a 308 redirect to the media host. `tools/site-media/push.ts` writes the lines into `public/_redirects`, and `next.config.mjs` makes the same redirects from the list.
- The build downloads what it needs as data: the chrome renders, the pictures of the share cards and the contour logo.
- The markup of the contour logo goes into each page as raw HTML. `lib/contour-logo.ts` holds its SHA-256, and the build stops when the file in the bucket differs. So a change of that markup always needs a commit.
- The upload tool refuses an address that the list already has, unless the caller gives `--replace`. Then the old copy in `works-originals` moves to `replaced/`.
- The picture optimizer of Next.js is off in each mode, as it was in the export.

## Alternatives

- **Hashed names, as the Lab works have.** The chrome renders have dots and their own hashes in their names, and the upload tool of the works renames such files. A redirect for each old address must then change with each new version.
- **Move only the large folders.** The owner chose all files.
- **A CORS rule on the bucket.** One block used a picture as a CSS mask. It embeds the picture at build time now, so the bucket needs no rule.

## Consequences

- The build, the tests and the site walk need the network.
- A replaced file with the same address can show its old version for one hour.
- A picture on the media host cannot be a CSS mask, a canvas source or a `fetch` target in the browser. `tools/site-media/README.md` says what to do instead.
- The fonts, the sounds and the embed bundle stay in `public/`.
