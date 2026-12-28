# Chrome contour

These files make the chrome versions of the contour marks. The light map `env.jpg` is the light of the profile picture, in grey.

## A new post

Run this command after you add a post or change its title:

```sh
bun tools/chrome-contour/render.ts the-post-slug
```

- Without a slug, the command renders each post and each frame that has no up-to-date file.
- `--force` renders again when a PNG is up to date.
- The command makes two files and uploads them to the site media, as `chrome-contour/<name>`. Both have a transparent ground. The upload needs `rclone` with the remote `r2`, as `tools/site-media/README.md` says. `<slug>.<hash>.png` is the whole mark for the cover: 480 px, about 110 KB after oxipng. `<slug>.<hash>.card.webp` is a close view for the share card: 1200 by 628 px, about 160 KB.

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

`app/blog-cover/[slug]/route.tsx` reads the PNG, `app/blog-og/[slug]/route.tsx` reads the close view, and `app/page-og/[slug]/route.tsx` reads the frames, all through `lib/chrome-contour.ts`. The build downloads them from the site media. If `data/site-media.json` does not list a file, or lists an old hash, `bun run build` stops with the command that makes it.

## The other chrome files

`render.py` also made these files of the site media. Each command starts with `Blender -b --factory-startup -P tools/chrome-contour/render.py --`. Download `contour-logo/contour-logo-white.svg` from the site media first, and upload the result with `tools/site-media/push.ts`.

| File | Arguments | After the render |
| --- | --- | --- |
| `contour-logo/contour-logo-chrome.png` (footer, 404) | `OUT.png 480 128 tools/chrome-contour/env.jpg contour-logo-white.svg` | oxipng |
| `contour-logo/contour-logo-chrome-large.webp` (404 background) | `OUT.png 2048 128 tools/chrome-contour/env.jpg contour-logo-white.svg` | `cwebp -q 78 -alpha_q 90` |
| `avatar.png` (JSON-LD) | `OUT.png 1024 256 tools/chrome-contour/env.jpg contour-logo-white.svg` | put on `#101010`, oxipng |
| `icons/refikanadol.png` | `OUT.png 512 128 tools/chrome-contour/env.jpg` (chrome square without an SVG) | crop to the square, resize to 64 px with premultiplied alpha, oxipng |

The flat SVG marks stay in use for small sizes and for all other places.

## Finishes and turns

The brand guide in the lab tab uses these extra arguments after the SVG: `FINISH YAW,PITCH FRAMES`.

- `FINISH` is `chrome`, `wire`, `clay`, `porcelain`, `graphite`, `obsidian`, `cobalt`, `copper` or `acid`. For `clay` and `porcelain`, give `""` as the light map. Then the softboxes of the script light the object.
- `YAW,PITCH` turns the object, in degrees. The guide uses `28,-22`.
- With `FRAMES`, the object swings from side to side in one loop. Each frame is one PNG.

## How render.py works

The arguments are `OUT.png [SIZE_PX] [SAMPLES] [ENV.png] [MARK.svg] [FINISH] [YAW,PITCH] [FRAMES] [CROP]`. `CROP` is `X0,Y0,X1,Y1` as parts of the frame from its lower left corner, and Blender renders only this part. The output is an RGBA PNG with a transparent ground. The script was tested with Blender 5.2.

- **With `ENV.png`**, a lat-long light map, the object reflects the same light as the spheres of the profile picture. The light map lights only the reflections. The camera sees the ground, which is transparent. The map already holds the tones of the picture, so the base color is white.
- **Without `ENV.png`**, the softboxes in `LIGHTS` give a darker look.
- **Without `MARK.svg`**, the object is an inflated square: `z = DEPTH * sqrt((1 - x^2) * (1 - y^2))`. Its outline is an exact square, and it fills about 71% of the frame.
- **With `MARK.svg`**, the object is that mark: a round chrome band between each two lines, and a pillow in the inner line. The mark needs nested closed lines, with one path for each line and the same point order. The script reads only the path commands `m`, `l`, `h`, `v` and `z`. A curve gives wrong points without an error. Each band sits one step higher than the band around it, and each line shows as a dark groove. The camera is orthographic, and the 256-unit box of the SVG fills the frame, so the render sits exactly on the flat mark.
- **With `data-window` in the SVG**, the inner line stays open, because a picture goes there.
- **With ellipses in the SVG**, the object is the drawing of the setup: a round ring for each ellipse, and a ball on each ring. The last ball is the sun, which can sit off the middle of the drawing.

| Constant | Meaning |
| --- | --- |
| `DEPTH` | Thickness of the front half. 1 is round as a sphere on the center lines. |
| `N` | Grid steps for each side of the square |
| `HALF_FRAME` | Half of the frame width at the object, in scene units, for a 135 mm lens at 10.5 |
| `MARK_J`, `MARK_M` | Mesh steps along each line and across each band |
| `MARK_HARMONICS` | The low harmonics that stay in a line, so the 2-decimal steps of the SVG do not shake the reflections |
| `MARK_BAND` | Height of a band, in SVG units. The lines are about 9.4 apart. |
| `MARK_PILLOW` | Height of the pillow in the inner line |
| `MARK_STEP` | How much higher each band sits than the band around it. The steps have no sides, so light goes below the bands and they stay bright. |
| `ORBIT_WIDTH` | The part of the 256-unit box that the drawing of the setup fills |
| `ORBIT_TUBE`, `ORBIT_BALL` | The radius of a ring in units of the drawing, and the size of a ball against its dot |
| `WIRE` | Line width of the `wire` finish, in scene units. This finish uses fewer mesh steps, so it reads as lines. A holdout hides the lines behind the surface. |
| `FINISHES` | For each finish: linear base color, metallic, roughness, and exposure in stops |
| `LIGHTS` | One softbox in each row: azimuth, elevation, width, height, strength, soft edge, and gradient |

In `LIGHTS`, azimuth 0 is the camera, a positive value is to the right, and 180 is behind the object. The width and the height are angles seen from the object. The soft edge goes from 0 to 0.5. The strength falls to 35% against the direction of the gradient. The five rows are, in order: the large box at the upper left, the box on the right, the box above, the dim glow from the floor, and the box behind the object that draws a thin line of light on the outline.

The mesh uses even angle steps, so the grid stays fine where the surface turns away. Each strip of a mark has its own points, so the grooves stay sharp. Blender uses the GPU when there is one, and the CPU also works.

## Liquid chrome cursor

Run `bun tools/chrome-contour/render-cursor.ts` to rebuild `chrome-cursor.webp`. The command checks the new file first and uploads it to the site media only after the check passes. Run `bun tools/chrome-contour/check-cursor.ts` to check the file on the media host, or give it a file path.

Each row has 64 frames. The first row holds the arrow. The second holds the hand. Each frame measures 56 by 56 pixels. The browser draws it at half size. If you change a shape, check its tip against the offsets in `app/globals.css`.

`render-cursor.ts` solves the Poisson equation inside each outline and keeps the edge at zero height. Two waves tilt the surface normals, so the reflections move while the tip stays in place. A bright rim surrounds the dark parts of the metal.

## Studio icon

Run `bun tools/chrome-contour/render-studio.ts /tmp/refikanadol.webp` to render the loop.
Use `tools/site-media/push.ts` to publish it as `icons/refikanadol.webp`.

The renderer uses the square from `render.py` and the same light map as the cursor.
Two waves change the depth of the surface. The edges stay fixed.
The loop has 120 frames at 25 frames per second.
Each frame measures 48 by 48 pixels.
The browser uses `icons/refikanadol.png` when the reader prefers less motion or the browser lacks WebP support.
