import { join } from "node:path";
import sharp from "sharp";
import { reflect } from "../../lib/contour-surface";

const output = process.argv[2];
if (!output) throw new Error("Give a path for the animated WebP file.");

const size = 48;
const frames = 120;
const samples = 4;
const width = size * samples;
const env = await sharp(join(__dirname, "env.jpg"))
	.ensureAlpha()
	.raw()
	.toBuffer({ resolveWithObject: true });
const light = {
	width: env.info.width,
	height: env.info.height,
	data: new Uint8ClampedArray(env.data),
};

function reflection(x: number, y: number, t: number) {
	const u = 1 - x * x;
	const v = 1 - y * y;
	const a = 2.8 * x - 1.9 * y + t;
	const b = 1.6 * x + 3.2 * y - t;
	const depth = 0.85 + 0.076 * Math.cos(a) + 0.052 * Math.sin(b);
	const dx = -0.076 * 2.8 * Math.sin(a) + 0.052 * 1.6 * Math.cos(b);
	const dy = 0.076 * 1.9 * Math.sin(a) + 0.052 * 3.2 * Math.cos(b);
	return reflect(
		light,
		(depth * x - dx * u) * v,
		(depth * y - dy * v) * u,
		Math.sqrt(u * v),
	);
}

const pixels = Buffer.alloc(size * size * frames);
for (let frame = 0; frame < frames; frame++) {
	const phase = (2 * Math.PI * frame) / frames;
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			let sum = 0;
			for (let j = 0; j < samples; j++) {
				for (let i = 0; i < samples; i++) {
					const nx = (2 * (x * samples + i) + 1) / width - 1;
					const ny = (2 * (y * samples + j) + 1) / width - 1;
					const tone = reflection(nx, ny, phase);
					sum += tone * tone;
				}
			}
			pixels[(frame * size + y) * size + x] = Math.round(
				Math.sqrt(sum) / samples,
			);
		}
	}
}

await sharp(pixels, {
	raw: { width: size, height: size * frames, pageHeight: size, channels: 1 },
})
	.webp({ loop: 0, delay: Array(frames).fill(40), quality: 82, effort: 6 })
	.toFile(output);
