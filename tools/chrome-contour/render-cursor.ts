import { spawnSync } from "node:child_process";
import os from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { reflect } from "../../lib/contour-surface";

const size = 28;
const resolution = 8;
const width = size * resolution;
const frames = 64;
const rimWidth = resolution / 2;

const shapes = [
	"M2.7 3.42 C2.5 1.9 2.95 1.58 4.32 2.35 L21.12 12.72 C23.85 14.41 23.12 16.56 19.93 16.25 C12.79 15.58 11.19 16.88 8.19 22.51 C6.85 25.02 4.78 24.64 4.52 21.73 Z",
	"M9 14.3 L9 4.45 C9 1.25 13.5 1.25 13.5 4.45 L13.5 10 C13.7 7.2 17.7 7.3 17.7 10.35 L17.7 11.9 C17.8 9.15 21.75 9.2 21.75 12.12 L21.75 13.5 C22 11.25 25.65 11.5 25.65 14.6 L25.65 16.5 C25.65 21 23.05 21.75 23.05 24.7 Q23.05 25.8 21.4 25.8 L12.25 25.8 C10.4 25.8 11.45 23.95 9.3 21.8 L3.12 15.75 C0.95 13.3 4.2 10.76 6.6 12.65 L8.35 14.37 Q9 15 9 14.3 Z",
];

const env = await sharp(join(__dirname, "env.jpg"))
	.ensureAlpha()
	.raw()
	.toBuffer({ resolveWithObject: true });
const light = {
	width: env.info.width,
	height: env.info.height,
	data: new Uint8ClampedArray(env.data),
};

async function surface(path: string) {
	const image = Buffer.from(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width}" viewBox="0 0 ${size} ${size}"><path d="${path}"/></svg>`,
	);
	const mask = await sharp(image).extractChannel("alpha").raw().toBuffer();
	const z = new Float32Array(mask.length);
	for (let step = 0; step < 1600; step++) {
		for (let i = width; i < mask.length - width; i++) {
			if (mask[i] > 127)
				z[i] = (z[i - 1] + z[i + 1] + z[i - width] + z[i + width] + 1) / 4;
		}
	}
	for (let i = 0; i < z.length; i++) z[i] = Math.sqrt(z[i]) * 1.1;
	return { z, mask };
}

const pixels = Buffer.alloc(width * width * frames * shapes.length * 4);
for (const [row, path] of shapes.entries()) {
	const { z, mask } = await surface(path);
	for (let f = 0; f < frames; f++) {
		const t = (2 * Math.PI * f) / frames;
		for (let i = 0; i < mask.length; i++) {
			if (!mask[i]) continue;
			const x = (i % width) / resolution;
			const y = Math.floor(i / width) / resolution;
			const a = 0.28 * x - 0.17 * y + t;
			const b = 0.1 * x + 0.34 * y - t;
			const nx =
				(z[i - 1] - z[i + 1]) / 2 + 0.18 * Math.sin(a) + 0.08 * Math.cos(b);
			const ny =
				(z[i - width] - z[i + width]) / 2 -
				0.12 * Math.sin(a) +
				0.16 * Math.cos(b);
			const lightness = reflect(light, nx, ny, 1);
			const rim =
				mask[i - rimWidth] < 128 ||
				mask[i + rimWidth] < 128 ||
				mask[i - rimWidth * width] < 128 ||
				mask[i + rimWidth * width] < 128;
			const tone = rim
				? 235
				: Math.min(255, Math.max(18, (lightness - 115) * 1.09 + 147));
			const dest =
				4 *
				((row * width + Math.floor(i / width)) * width * frames +
					f * width +
					(i % width));
			pixels[dest] = pixels[dest + 1] = pixels[dest + 2] = tone;
			pixels[dest + 3] = mask[i];
		}
	}
}
const sprite = sharp(pixels, {
	raw: { width: width * frames, height: width * 2, channels: 4 },
}).resize(size * 2 * frames, size * 4);
const file = join(os.tmpdir(), "chrome-cursor.webp");
await sprite.webp({ quality: 87, effort: 6 }).toFile(file);
const bun = (script: string, ...args: string[]) =>
	spawnSync("bun", [join(__dirname, script), ...args], { stdio: "inherit" })
		.status ?? 1;
const checked = bun("check-cursor.ts", file);
process.exit(
	checked ||
		bun("../site-media/push.ts", "--replace", "chrome-cursor.webp", file),
);
