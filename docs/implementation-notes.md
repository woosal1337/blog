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

## Lowercase text

One rule in `app/globals.css` sets `text-transform: lowercase` on every element. It changes only the painted case. The source text, the metadata, logos, book covers and YouTube frames stay as they are.

## Page that does not exist

In `components/blocks/not-found-line.tsx`, an inline script swaps the line before React starts. `suppressHydrationWarning` is there for that reason.

## Episode kits

In `lib/video-utils.ts`, `intro` is one sentence above the file list. Without it, the page uses the words of the first episode.
