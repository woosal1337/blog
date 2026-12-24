import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import siteMedia from "../../data/site-media.json";
import manifest from "../../data/works-media.json";
import { workFile, workMedia } from "../../lib/works-media";

const stored = new Set(
	execFileSync("rclone", ["lsf", "-R", "--files-only", "r2:works-media"])
		.toString()
		.trim()
		.split("\n"),
);
const used = Object.entries(manifest).flatMap(([key, entry]) => {
	if (!("widths" in entry)) return [workFile(key).href];
	const { srcSet = "", video } = workMedia(key);
	const images = srcSet.split(", ").map((item) => item.split(" ")[0]);
	return video ? [...images, video] : images;
});
const names = new Set([
	...used.map((url) => url.replace("/works-media/", "")),
	...siteMedia.map((file) => `site/${file}`),
]);

const missing = [...names].filter((name) => !stored.has(name));
assert.deepEqual(missing, [], "R2 does not have these files");
console.log(`R2 has all ${names.size} files.`);

const old = [...stored].filter((name) => !names.has(name));
if (old.length) console.log(`Not in use any more:\n${old.join("\n")}`);
