import assert from "node:assert/strict";
import sharp from "sharp";

async function sprite(file?: string) {
	if (file) return file;
	const url = `${process.env.WORKS_MEDIA_URL ?? "https://works-media.chele.bi"}/site/chrome-cursor.webp`;
	const response = await fetch(url);
	assert.ok(response.ok, `${url} answers with ${response.status}.`);
	return Buffer.from(await response.arrayBuffer());
}

const { data, info } = await sharp(await sprite(process.argv[2]))
	.raw()
	.toBuffer({ resolveWithObject: true });

const size = 56;
const frames = 64;
assert.equal(info.width, frames * size);
assert.equal(info.height, 2 * size);
assert.equal(info.channels, 4);

for (const [row, tip] of [3, 11].entries()) {
	const offset = (x: number, y: number) =>
		((row * size + y) * info.width + x) * 4;
	assert.ok(data[offset(tip * 2, 5) + 3] > 0);
	for (let frame = 1; frame < frames; frame++) {
		let changed = 0;
		for (let y = 0; y < size; y++) {
			for (let x = 0; x < size; x++) {
				const first = offset(x, y);
				const pixel = offset(x + frame * size, y);
				assert.equal(
					data[pixel + 3],
					data[first + 3],
					"The silhouette must stay fixed.",
				);
				if (data[pixel + 3] === 255 && data[pixel] !== data[first]) changed++;
			}
		}
		assert.ok(changed > 0, "The reflections must move.");
	}
}
