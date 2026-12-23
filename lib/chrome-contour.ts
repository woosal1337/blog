import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { orbitSvg } from "@/components/blocks/setup-orbit";
import { contourFrame } from "./contour-frame";

// The name holds a hash of the contour lines, so a post with a changed title cannot keep an old render.
export function chromeContourName(slug: string, svg: string, kind = "png") {
	const lines = [...svg.matchAll(/ d="([^"]+)"/g)].map((match) => match[1]);
	const hash = createHash("sha256")
		.update(lines.join("\n") || svg)
		.digest("hex");
	return `${slug}.${hash.slice(0, 10)}.${kind}`;
}

function readRender(slug: string, svg: string, kind?: string) {
	const name = chromeContourName(slug, svg, kind);
	const file = path.join(process.cwd(), "public", "chrome-contour", name);
	if (!fs.existsSync(file)) {
		throw new Error(
			`public/chrome-contour/${name} is missing. Run: bun tools/chrome-contour/render.ts ${slug}`,
		);
	}
	return fs.readFileSync(file);
}

/** The whole mark of a post, for its cover. */
export function chromeContourSrc(slug: string, svg: string) {
	return `data:image/png;base64,${readRender(slug, svg).toString("base64")}`;
}

/** A close view of the mark, for the share card. */
export function chromeContourCloseUp(slug: string, svg: string) {
	return readRender(slug, svg, "card.webp");
}

/** The chrome frame around the picture of a share card. */
export async function chromeFrame(slug: string) {
	return readRender(`frame-${slug}`, await contourFrame(slug), "card.webp");
}

/** The orbits of the setup, in chrome. */
export function chromeOrbits() {
	return readRender("setup-orbits", orbitSvg(), "card.webp");
}
