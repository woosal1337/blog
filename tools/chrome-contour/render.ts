import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromeContourName } from "../../lib/chrome-contour";
import { generateContour } from "../../lib/contour";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const POSTS = path.join(ROOT, "app/(website)/blog/(post)");
const OUT = path.join(ROOT, "public/chrome-contour");
const BLENDER =
	process.env.BLENDER ?? "/Applications/Blender 5.2.app/Contents/MacOS/Blender";
const SIZE = "480";
const SAMPLES = "128";

function run(command: string, args: string[]) {
	const result = spawnSync(command, args, { encoding: "utf8" });
	if (result.status !== 0) {
		throw new Error(
			`${command} failed: ${result.error?.message ?? ""}\n${result.stdout ?? ""}${result.stderr ?? ""}`,
		);
	}
}

function postTitle(slug: string) {
	const mdx = fs.readFileSync(path.join(POSTS, slug, "page.mdx"), "utf8");
	const match = /^\s*title:\s*("(?:[^"\\]|\\.)*")/m.exec(mdx);
	if (!match)
		throw new Error(`The meta of ${slug} has no title in double quotes.`);
	return JSON.parse(match[1]) as string;
}

const args = process.argv.slice(2);
const force = args.includes("--force");
const slugs = args.filter((arg) => arg !== "--force");
const all = fs
	.readdirSync(POSTS)
	.filter((slug) => fs.existsSync(path.join(POSTS, slug, "page.mdx")));
fs.mkdirSync(OUT, { recursive: true });

for (const slug of slugs.length ? slugs : all) {
	const svg = await generateContour(postTitle(slug), "#f5f5f5");
	const name = chromeContourName(slug, svg);
	const target = path.join(OUT, name);
	if (fs.existsSync(target) && !force) {
		console.log(`${name}: up to date`);
		continue;
	}
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chrome-contour-"));
	try {
		const mark = path.join(tmp, "mark.svg");
		const png = path.join(tmp, "out.png");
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
			SIZE,
			SAMPLES,
			path.join(HERE, "env.jpg"),
			mark,
		]);
		run("oxipng", ["-q", "-o", "4", "--strip", "safe", png]);
		for (const old of fs.readdirSync(OUT)) {
			if (old.startsWith(`${slug}.`)) fs.rmSync(path.join(OUT, old));
		}
		fs.copyFileSync(png, target);
		console.log(`${name}: rendered`);
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
}
