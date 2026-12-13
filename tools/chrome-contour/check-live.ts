import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { generateContour } from "../../lib/contour";
import { createChromeRenderer } from "../../lib/contour-surface";

const svg = await generateContour("ege");
assert.equal((svg.match(/<path /g) ?? []).length, 8);
assert.equal(
	createHash("sha256").update(svg).digest("hex"),
	"cae5d7962fa92f97f59c7979a15910b74ca50dace1940e7f6656e18e68e55e2e",
);

const light = {
	width: 2,
	height: 2,
	data: new Uint8ClampedArray([
		0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 255, 0, 0, 0, 255,
	]),
};
const render = await createChromeRenderer("ege", light);
const preview = render(320);
assert.deepEqual(preview, render(320));
assert.notDeepEqual(preview, (await createChromeRenderer("π", light))(320));
const png = render(1024);
assert.equal(png.length, 1024 * 1024 * 4);
assert.equal(png[(512 * 1024 + 512) * 4 + 3], 255);
const tones = new Set<number>();
for (let i = 0; i < png.length; i += 4) {
	if (png[i + 3] === 255) tones.add(png[i]);
}
assert.ok(
	tones.size > 100,
	"The light map changes the brightness across each band.",
);

const wide = (await createChromeRenderer("200", light))(320);
for (let i = 0; i < 320; i++) {
	for (const edge of [i, 319 * 320 + i, i * 320, i * 320 + 319]) {
		assert.equal(wide[edge * 4 + 3], 0, "A wide mark fits inside the frame.");
	}
}
