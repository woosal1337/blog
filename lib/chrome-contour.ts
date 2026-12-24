import { createHash } from "node:crypto";
import { orbitSvg } from "@/components/blocks/setup-orbit";
import files from "@/data/site-media.json";
import { contourFrame } from "./contour-frame";
import { siteMedia } from "./site-media";
import { fetchMedia } from "./works-media";

export function chromeContourName(slug: string, svg: string, kind = "png") {
	const lines = [...svg.matchAll(/ d="([^"]+)"/g)].map((match) => match[1]);
	const hash = createHash("sha256")
		.update(lines.join("\n") || svg)
		.digest("hex");
	return `${slug}.${hash.slice(0, 10)}.${kind}`;
}

function readRender(slug: string, svg: string, kind?: string) {
	const file = `chrome-contour/${chromeContourName(slug, svg, kind)}`;
	if (!files.includes(file)) {
		throw new Error(
			`The site media has no ${file}. Run: bun tools/chrome-contour/render.ts ${slug}`,
		);
	}
	return fetchMedia(siteMedia(file));
}

export async function chromeContourSrc(slug: string, svg: string) {
	const render = await readRender(slug, svg);
	return `data:image/png;base64,${render.toString("base64")}`;
}

export function chromeContourCloseUp(slug: string, svg: string) {
	return readRender(slug, svg, "card.webp");
}

export async function chromeFrame(slug: string) {
	return readRender(`frame-${slug}`, await contourFrame(slug), "card.webp");
}

export function chromeOrbits() {
	return readRender("setup-orbits", orbitSvg(), "card.webp");
}
