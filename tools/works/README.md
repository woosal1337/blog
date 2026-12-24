# Works

The lab tab (`/lab`) shows art, images, videos, designs, brand guides and research. Each piece in it is a work, and each work is one MDX file. The media of all works is in Cloudflare R2. Git holds only the list of the media, `data/works-media.json`.

## Add a work

1. Choose a slug, for example `new-logo`.
2. Upload the media:

   ```sh
   bun tools/works/push.ts new-logo ~/renders/*.png ~/renders/turn.mp4
   ```

3. Make `app/(website)/lab/(work)/new-logo/page.mdx`. Copy the file of a work with the same kind.
4. Set `meta`. The `cover` is a key from `data/works-media.json`, for example `new-logo/front`.
5. Run `bun run build`. The build stops if a page names media that is not in the list.

| Kind | Start from |
| --- | --- |
| `brand`: a logo, an icon, a revamp | `contour-mark` |
| `image`, `video`, `design`, `art`, `research` | `chrome-spheres` |

`draft: true` in `meta` keeps a work out of the tab and the sitemap. The page itself stays reachable by its address.

## The upload command

`push.ts` needs `rclone` with a remote named `r2`, and `ffmpeg` for videos. The remote can come from `RCLONE_CONFIG_R2_*` variables.

| Input | In `works-media` | In `works-originals` |
| --- | --- | --- |
| Image | WebP at 640, 1280 and 2000 px, without metadata | The source file |
| Video or GIF | MP4 at 1920 px or less, and a poster | The source file |
| Other file, or any file with `--file` | The same file, for a download | The source file |

- The name of the source file becomes the key: `Front View.png` becomes `new-logo/front-view`.
- Each name in R2 holds a hash. A new version of a file gets a new address, and old pages keep working.
- `bun tools/works/check.ts` checks that R2 has each file. It also lists files that no work uses.

## The page

A work uses the frame of a blog post: `components/blocks/post-shell.tsx` gives both the top bar, the contents list, the stamp and the previous and next links. Show more media than text. Start with one line that has an *accent*. Then use one short line for each section, or none.

## Blocks

Import these from `@/components/blocks/work-blocks`. Each one is optional.

| Block | Use |
| --- | --- |
| `WorkHeader` | The header of a blog post, with the kind of the work and the cover |
| `WorkPart` | The opener of one part, with links to the other parts. Use it for a work with two or more parts. |
| `Plate` | One picture, video or live drawing, with a caption |
| `Plates` | A row of 2, 3, 4 or 5 plates. Use two for before and after. |
| `ClearSpace` | The free zone around a mark |
| `Swatches` | Colors with a name, the hex value and the use |
| `TypeSample` | One typeface at a large size |
| `Misuse` | Six things to avoid with a mark |
| `Downloads` | Files to keep. Upload them with `--file`. |
| `Approach` | The tools, short steps and the prompt. Put it below `## How it was made`. |

A brand guide uses this order: construction, space and size, one color, 3D form, finishes, color, type, motion, in use, what to avoid, files, how it was made. The wireframe, the clay and the colors of a 3D mark come from `tools/chrome-contour/render.py`.

## The share cards

Every share card of the site comes from `lib/share-card.tsx`. The build makes the cards, so the build must reach the media.

| Card | Route | Pictures |
| --- | --- | --- |
| A work | `app/lab-og` | Its cover |
| A blog post | `app/blog-og` | The close view of its chrome mark |
| A tab or a person | `app/page-og` | The newest content of the tab, or the portrait, in a chrome frame |

A work can set `shareNote` in `meta`. Its card shows that text before the date.

A video keeps its YouTube thumbnail. When you change the look of the cards, increase the number after `?v=` in `lib/seo.ts`. Apps then load the new image.

## Where the media comes from

- Without `WORKS_MEDIA_URL`, the site reads `/works-media` from a local server on port 3061:

  ```sh
  rclone serve http r2:works-media --addr 127.0.0.1:3061 --read-only --vfs-cache-mode full
  ```

- With `WORKS_MEDIA_URL`, the site uses that public address. The static export stops without it. The deploy workflow uses `https://works-media.chele.bi`, so an upload to `works-media` is public at once. `works-originals` is private.

A static export writes its build to `.next`, also when `NEXT_DIST_DIR` has a different name. Build a local server that must keep running into its own folder: `NEXT_DIST_DIR=.next-dev bun run build`, then `NEXT_DIST_DIR=.next-dev bun run start`.
