/** Checks the contrast math, and that R2 holds each file of data/works-media.json.
 *    bun tools/works/check.ts */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import manifest from "../../data/works-media.json";
import { contrast } from "../../lib/contrast";
import { workFile, workMedia } from "../../lib/works-media";

assert.equal(contrast("#000000", "#ffffff"), 21);
assert.equal(contrast("#767676", "#ffffff").toFixed(2), "4.54");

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
const names = new Set(used.map((url) => url.replace("/works-media/", "")));

const missing = [...names].filter((name) => !stored.has(name));
assert.deepEqual(missing, [], "R2 does not have these files");
console.log(`R2 has all ${names.size} files.`);

const old = [...stored].filter((name) => !names.has(name));
if (old.length) console.log(`Not in use any more:\n${old.join("\n")}`);
