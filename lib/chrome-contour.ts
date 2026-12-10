import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

// The name holds a hash of the contour lines, so a post with a changed title cannot keep an old render.
export function chromeContourName(slug: string, svg: string) {
	const lines = [...svg.matchAll(/ d="([^"]+)"/g)].map((match) => match[1]);
	const hash = createHash("sha256").update(lines.join("\n")).digest("hex");
	return `${slug}.${hash.slice(0, 10)}.png`;
}

export function chromeContourSrc(slug: string, svg: string) {
	const name = chromeContourName(slug, svg);
	const file = path.join(process.cwd(), "public", "chrome-contour", name);
	if (!fs.existsSync(file)) {
		throw new Error(
			`public/chrome-contour/${name} is missing. Run: bun tools/chrome-contour/render.ts ${slug}`,
		);
	}
	return `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`;
}
