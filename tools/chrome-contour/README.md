# Chrome contour

These files make the chrome versions of the contour marks. The light map `env.jpg` is the light of the profile picture, in grey.

## A new post

Run this command after you add a post or change its title:

```sh
bun tools/chrome-contour/render.ts the-post-slug
```

- Without a slug, the command renders each post and each frame that has no up-to-date file.
- `--force` renders again when a PNG is up to date.
- The command makes two files in `public/chrome-contour/`, both with a transparent ground. `<slug>.<hash>.png` is the whole mark for the cover: 480 px, about 110 KB after oxipng. `<slug>.<hash>.card.webp` is a close view for the share card: 1200 by 628 px, about 160 KB.

The hash comes from the contour lines of the title. A changed title thus needs a new render.

## The frames of the share cards

The shelf, projects, videos and about cards, and the card of each person on the wall, show pictures in a chrome frame. `lib/contour-frame.ts` holds the list with the size of each window. The slug is the seed, so each person has different waves.

Run this command after you add a person to `data/fame.ts`:

```sh
bun tools/chrome-contour/render.ts frame-the-person-slug
```

- A new book, project or video needs no render. The build puts the new picture in the same frame.
- `bun tools/chrome-contour/render.ts setup-orbits` renders the drawing of the setup card, `orbitSvg()`, as chrome rings and balls.

## Requirements

- Blender 5.2 or later. The default path is `/Applications/Blender 5.2.app/Contents/MacOS/Blender`. Set `BLENDER` for a different path.
- `oxipng` on the `PATH` (`brew install oxipng`).

## The build check

`app/blog-cover/[slug]/route.tsx` reads the PNG, `app/blog-og/[slug]/route.tsx` reads the close view, and `app/page-og/[slug]/route.tsx` reads the frames, all through `lib/chrome-contour.ts`. If a file is missing or has an old hash, `bun run build` stops with the command that makes it.

## The other chrome files

`render.py` also made these files. Each command starts with `Blender -b --factory-startup -P tools/chrome-contour/render.py --`.

| File | Arguments | After the render |
| --- | --- | --- |
| `public/contour-logo/contour-logo-chrome.png` (footer, 404) | `OUT.png 480 128 tools/chrome-contour/env.jpg public/contour-logo/contour-logo-white.svg` | oxipng |
| `public/contour-logo/contour-logo-chrome-large.webp` (404 background) | `OUT.png 2048 128 tools/chrome-contour/env.jpg public/contour-logo/contour-logo-white.svg` | `cwebp -q 78 -alpha_q 90` |
| `public/avatar.png` (JSON-LD) | `OUT.png 1024 256 tools/chrome-contour/env.jpg public/contour-logo/contour-logo-white.svg` | put on `#101010`, oxipng |
| `public/icons/refikanadol.png` | `OUT.png 512 128 tools/chrome-contour/env.jpg` (no SVG: the chrome square) | crop to the square, resize to 64 px with premultiplied alpha, oxipng |

The flat SVG marks stay in use for small sizes and for all other places.

## Finishes and turns

The brand guide in the lab tab uses these extra arguments after the SVG: `FINISH YAW,PITCH FRAMES`.

- `FINISH` is `chrome`, `wire`, `clay`, `porcelain`, `graphite`, `obsidian`, `cobalt`, `copper` or `acid`. For `clay` and `porcelain`, give `""` as the light map. Then the softboxes of the script light the object.
- `YAW,PITCH` turns the object, in degrees. The guide uses `28,-22`.
- With `FRAMES`, the object swings from side to side in one loop. Each frame is one PNG.

## Liquid chrome cursor

Run `bun tools/chrome-contour/render-cursor.ts` to rebuild `public/chrome-cursor.webp`. Run `bun tools/chrome-contour/check-cursor.ts` to check the file.

Each row has 64 frames. The first row holds the arrow. The second holds the hand. Each frame measures 56 by 56 pixels. The browser draws it at half size. If you change a shape, check its tip against the offsets in `app/globals.css`.
