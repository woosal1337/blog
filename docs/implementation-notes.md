# Implementation notes

These notes give the reasons that the code cannot show. The files are grouped by feature.

## Profile picture

`components/ds/profile-lockup.tsx` with `lib/pointer-lean.ts`:

- `REACH` is the distance in px from the edge of the picture where the pointer still has an effect. The glass buttons use the same value.
- `pointerLean` gives an amount and a direction. The amount is 0 at the center, 1 at the edge, and 0 again at `reach` px outside the edge.
- In `FEEL`, `stretch` and `squeeze` are parts of the size, and `shift` is in px. `calm` and `excited` are the size of the liquid wobble in px, at rest and with the pointer at the edge.
- The picture stretches along the line to the pointer, squeezes across it, and moves toward the pointer.
- Only a mouse moves the picture. A touch has no hover, so the picture would keep the lean of the last touch.
- The clip keeps the flat base of the lower sphere straight while the picture moves.
- The second image is a mirror copy below the base. The motion moves pixels up, and the copy fills the gap.
- The hue turn moves the noise between its color channels, so the surface flows in a loop with no jump.

## Chrome cursor

`components/ds/chrome-cursor.tsx` and `app/globals.css`:

- The system cursor stays until the first frame of the sprite is available.
- Only the reflections and the press animate. The tip follows the mouse directly.
- Each row of the sprite has 64 frames. The tips of the arrow and the finger stay in place.

## Silver metal

`components/ds/silver-metal.ts` and `app/globals.css`:

- All instances of `metal-fx` share one renderer, and `MetalBadge` always asks for "chromatic". The hook gives all of them the neutral silver of the profile picture.
- `setSharedPresetMode` starts the renderer and throws without WebGL2. The empty `catch` keeps the page up.
- The shader has a blue-white highlight. The grey filter makes it neutral.
- The filter rule is outside the CSS layers. `metal-fx` adds its classes at run time, so Tailwind drops the rule from a layer.

## Contour marks

`lib/contour-surface.ts` and `lib/chrome-contour.ts`:

- Each ring has its own center. `polarRing` measures all eight from the center of the image.
- `reflect` gives the brightness of the light map at each angle.
- Each band has a round cross section. The center is one dome with a round crown, and its rim follows the inner ring. A few steps of Newton's method solve for the radius on the dome.
- The slope of the ring turns each reflection with the curve.
- Four samples in each pixel smooth the edges. A wide mark gets a small margin.
- The name of a chrome PNG holds a hash of the contour lines. So a post with a changed title cannot keep an old render.
- The playground uses the same light map as the Blender renders.

## Share cards

`lib/share-card.tsx`, `lib/contour-frame.ts`, and `lib/chrome-contour.ts`:

- A card is 1200 by 628 px. It has the address, the title and one line at the lower left, and pictures at the right.
- The card renderer reads PNG only. The answer is a JPEG, because a photo as PNG is above the 600 KB that WhatsApp accepts for a preview.
- The fade behind the title is in the alpha of the picture. So an empty area keeps the exact ground color.
- `ART_LEFT` moves the art to the right, so its middle is clear of the title. A title above 26 characters gets more ground behind it. A card with a frame keeps the normal layout, because the window of the frame has a fixed place.
- `position` in `CardTile` is a CSS `object-position` with two values. `zoom` of 1 shows as much of the picture as the tile allows. A logo is trimmed first, because the empty edge of a logo file makes the logo small.
- One picture fills its window. More pictures stand in it with space around them. The pictures in a frame are grey, like the chrome.
- `CARD_FRAMES` lists each card with a frame. The name is the slug of the card and the seed of its waves. A window is in px of the card, and `SCALE` is the number of px for each SVG unit.
- In `contourFrame`, the first line is the window, and the waves grow with each line. `NARROW` is the narrowest part of a band, in SVG units. `BLUR` softens each corner. Without it, the reflections fold where an edge meets its round corner.
- `cardCrop` in `data/fame.ts` is a closer crop for a person whose face is small in the photo.
- The tiles of a tab show its newest content, so a new post, work or project changes the card.
- When the look of the cards changes, increase the number after `?v=` in `lib/seo.ts`.

## Lab

`lib/works.ts`, `lib/works-media.ts`, `components/blocks/work-blocks.tsx`, and `tools/works/`:

- `tools/works/README.md` has the steps for a new work.
- A key such as `contour-mark/chrome` names a file in `data/works-media.json`. For a video, `src` is the poster.
- Without `WORKS_MEDIA_URL`, `next.config.mjs` sends `/works-media` to the local R2 server. A static export needs the variable.
- The build tries each download four times, so one network timeout does not stop a deploy.
- `push.ts` turns a photo by its EXIF data first, because the web copy has no EXIF. The list changes last, so it never names a file that is not in R2.
- On `/lab`, an odd count gets a wide first card, so the last row is always full.
- `components/ds/loop-video.tsx` plays a silent loop only on the screen. With reduced motion, it waits for the reader. Low Power Mode on an iPhone blocks autoplay, and then the play button shows. A fast scroll only aborts the start.
- In `components/blocks/contour-guide.tsx`, the size samples cut the empty edges of the file. So each label gives the height of the mark.

## Drawing cards on the home page

`components/ds/drawing-card.tsx` with `components/blocks/lab-hill.tsx` and `components/blocks/setup-orbit.tsx`:

- A drawing is 680 by 150 px. A narrow card shows its middle.
- The hill of the lab card is the contour mark of the site, turned by `TURN` and laid flat. Each line sits `LIFT` px higher than the line around it.
- Each line has the fill of the card. The SVG draws the lowest line first, so a higher line covers the lines behind it.
- A dotted trail goes from line to line to the top. `trailIndex` gives its place on each line, and `CAMPS` lists the lines with a dot.
- With the pointer on the card, each line rises by `RISE` px for each step above the ground, so the hill grows.

## Lowercase text

One rule in `app/globals.css` sets `text-transform: lowercase` on every element. It changes only the painted case. The source text, the metadata, logos, book covers and YouTube frames stay as they are.

## Page that does not exist

In `components/blocks/not-found-line.tsx`, an inline script swaps the line before React starts. `suppressHydrationWarning` is there for that reason.

## Episode kits

In `lib/video-utils.ts`, `intro` is one sentence above the file list. Without it, the page uses the words of the first episode.
