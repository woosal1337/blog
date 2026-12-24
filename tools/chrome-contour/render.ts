import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { orbitSvg } from "../../components/blocks/setup-orbit";
import { chromeContourName } from "../../lib/chrome-contour";
import { generateContour } from "../../lib/contour";
import { CARD_FRAMES, contourFrame } from "../../lib/contour-frame";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const POSTS = path.join(ROOT, "app/(website)/blog/(post)");
const LIST = path.join(ROOT, "data/site-media.json");
const PUSH = path.join(ROOT, "tools/site-media/push.ts");
const BLENDER =
	process.env.BLENDER ?? "/Applications/Blender 5.2.app/Contents/MacOS/Blender";
const VIEWS = [
	{ kind: "png", args: ["480", "128"], after: [] },
	{
		kind: "card.webp",
		args: ["1920", "64"],
		after: ["chrome", "0,0", "0", "0.1875,0.3365,0.8125,0.6635"],
	},
];

function run(command: string, args: string[]) {
	const result = spawnSync(command, args, { encoding: "utf8" });
	if (result.status !== 0) {
		throw new Error(
			`${command} failed: ${result.error?.message ?? ""}\n${result.stdout ?? ""}${result.stderr ?? ""}`,
		);
	}
}

function listed(): string[] {
	return JSON.parse(fs.readFileSync(LIST, "utf8"));
}

function postTitle(slug: string) {
	const mdx = fs.readFileSync(path.join(POSTS, slug, "page.mdx"), "utf8");
	const match = /^\s*title:\s*("(?:[^"\\]|\\.)*")/m.exec(mdx);
	if (!match)
		throw new Error(`The meta of ${slug} has no title in double quotes.`);
	return JSON.parse(match[1]) as string;
}

function drawing(slug: string) {
	if (slug === "setup-orbits") return orbitSvg();
	if (slug.startsWith("frame-")) return contourFrame(slug.slice(6));
	return generateContour(postTitle(slug), "#f5f5f5");
}

const args = process.argv.slice(2);
const force = args.includes("--force");
const slugs = args.filter((arg) => arg !== "--force");
const posts = fs
	.readdirSync(POSTS)
	.filter((slug) => fs.existsSync(path.join(POSTS, slug, "page.mdx")));
const cards = [
	...Object.keys(CARD_FRAMES).map((slug) => `frame-${slug}`),
	"setup-orbits",
];
for (const slug of slugs.length ? slugs : [...posts, ...cards]) {
	const svg = await drawing(slug);
	const views = cards.includes(slug) ? VIEWS.slice(1) : VIEWS;
	const names = views.map(({ kind }) => chromeContourName(slug, svg, kind));
	const current = listed().filter(
		(file) =>
			!file.startsWith(`chrome-contour/${slug}.`) ||
			names.includes(file.slice("chrome-contour/".length)),
	);
	fs.writeFileSync(LIST, JSON.stringify(current, null, "\t"));
	for (const [i, view] of views.entries()) {
		const address = `chrome-contour/${names[i]}`;
		if (current.includes(address) && !force) {
			console.log(`${names[i]}: up to date`);
			continue;
		}
		const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chrome-contour-"));
		try {
			const mark = path.join(tmp, "mark.svg");
			const png = path.join(tmp, "out.png");
			const target = path.join(tmp, names[i]);
			fs.writeFileSync(mark, svg);
			run(BLENDER, [
				"-b",
				"--factory-startup",
				"--python-exit-code",
				"1",
				"-P",
				path.join(HERE, "render.py"),
				"--",
				png,
				...view.args,
				path.join(HERE, "env.jpg"),
				mark,
				...view.after,
			]);
			if (view.kind === "png") {
				run("oxipng", ["-q", "-o", "4", "--strip", "safe", png]);
				fs.copyFileSync(png, target);
			} else {
				await sharp(png).webp({ quality: 84, alphaQuality: 90 }).toFile(target);
			}
			run("bun", [PUSH, "--replace", address, target]);
			console.log(`${names[i]}: rendered`);
		} finally {
			fs.rmSync(tmp, { recursive: true, force: true });
		}
	}
}
run("bunx", ["biome", "format", "--write", LIST]);
