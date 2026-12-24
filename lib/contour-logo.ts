import "server-only";

import { createHash } from "node:crypto";
import { siteMedia } from "./site-media";
import { fetchMedia } from "./works-media";

const FILE = "/contour-logo/contour-logo-white.svg";
const SHA256 =
	"f5d49fd43c7bde28234f305480a6ba2dccdd9a69377a4cb39cea65991268f0b0";

let markup: Promise<string> | undefined;

async function download(): Promise<string> {
	const file = await fetchMedia(siteMedia(FILE));
	const hash = createHash("sha256").update(file).digest("hex");
	if (hash !== SHA256) {
		throw new Error(
			`The site media file ${FILE} has the hash ${hash}. lib/contour-logo.ts expects ${SHA256}.`,
		);
	}
	return file.toString("utf8");
}

export function contourLogoMarkup(): Promise<string> {
	markup ??= download().catch((error) => {
		markup = undefined;
		throw error;
	});
	return markup;
}
