/** Puts the media of one work in R2 and records it in data/works-media.json. See README.md in this folder.
 *    bun tools/works/push.ts <slug> [--file] <file>... */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { slugify } from "../../lib/blog-utils";

const WIDTHS = [640, 1280, 2000];
const IMAGES = new Set([
	".png",
	".jpg",
	".jpeg",
	".webp",
	".avif",
	".tif",
	".tiff",
]);
const VIDEOS = new Set([".mp4", ".mov", ".webm", ".mkv", ".gif"]);
const MANIFEST = path.join(__dirname, "..", "..", "data", "works-media.json");

const [slug, ...rest] = process.argv.slice(2);
const asFile = rest.includes("--file");
const files = rest.filter((arg) => arg !== "--file");
if (!slug || slug !== slugify(slug) || files.length === 0) {
	console.error("Usage: bun tools/works/push.ts <slug> [--file] <file>...");
	process.exit(1);
}

const stage = fs.mkdtempSync(path.join(os.tmpdir(), "works-"));
const web = path.join(stage, "web", slug);
const originals = path.join(stage, "originals", slug);
fs.mkdirSync(web, { recursive: true });
fs.mkdirSync(originals, { recursive: true });

async function webCopies(source: string, stem: string) {
	// autoOrient first: a phone photo keeps its rotation in EXIF, and the web copy has no EXIF.
	const { data, info } = await sharp(source, { limitInputPixels: false })
		.rotate()
		.toColorspace("srgb")
		.png({ compressionLevel: 1 })
		.toBuffer({ resolveWithObject: true });
	const largest = Math.min(info.width, WIDTHS[WIDTHS.length - 1]);
	const widths = [...WIDTHS.filter((width) => width < largest), largest];
	await Promise.all(
		widths.map((width) =>
			sharp(data, { limitInputPixels: false })
				.resize(width)
				.webp({ quality: 84, alphaQuality: 90 })
				.toFile(`${stem}.${width}.webp`),
		),
	);
	return { width: info.width, height: info.height, widths };
}

const entries: Record<string, unknown> = {};
try {
	for (const file of files) {
		const ext = path.extname(file).toLowerCase();
		const name = slugify(path.basename(file, path.extname(file)));
		if (!name) throw new Error(`${file} needs a name with letters or digits.`);
		const bytes = fs.readFileSync(file);
		const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
		const stem = path.join(web, `${name}.${hash}`);

		if (!asFile && IMAGES.has(ext)) {
			entries[`${slug}/${name}`] = { hash, ...(await webCopies(file, stem)) };
		} else if (!asFile && VIDEOS.has(ext)) {
			const run = (args: string[]) =>
				execFileSync("ffmpeg", ["-v", "error", "-y", "-i", file, ...args], {
					stdio: "inherit",
				});
			run([
				...["-vf", "scale='trunc(min(1920,iw)/2)*2':-2"],
				...["-c:v", "libx264", "-crf", "21", "-preset", "slow"],
				...["-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart"],
				`${stem}.mp4`,
			]);
			const poster = path.join(stage, `${name}.png`);
			run(["-frames:v", "1", poster]);
			entries[`${slug}/${name}`] = {
				hash,
				...(await webCopies(poster, stem)),
				video: true,
			};
		} else {
			fs.copyFileSync(file, `${stem}${ext}`);
			entries[`${slug}/${name}${ext}`] = { hash, bytes: bytes.length };
		}
		fs.copyFileSync(file, path.join(originals, `${name}.${hash}${ext}`));
		console.log(`ready ${slug}/${name}`);
	}

	const copy = (from: string, bucket: string, ...flags: string[]) =>
		execFileSync(
			"rclone",
			["copy", path.join(stage, from), `r2:${bucket}`, ...flags],
			{
				stdio: "inherit",
			},
		);
	copy("originals", "works-originals");
	copy(
		"web",
		"works-media",
		"--header-upload",
		"Cache-Control: public, max-age=31536000, immutable",
	);

	// The list changes last, so it never names a file that is not in R2.
	const manifest = {
		...JSON.parse(fs.readFileSync(MANIFEST, "utf8")),
		...entries,
	};
	const sorted = Object.fromEntries(
		Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)),
	);
	fs.writeFileSync(MANIFEST, JSON.stringify(sorted, null, "\t"));
	execFileSync("bunx", ["biome", "format", "--write", MANIFEST], {
		stdio: "ignore",
	});
	console.log(Object.keys(entries).join("\n"));
} finally {
	fs.rmSync(stage, { recursive: true });
}
