import files from "@/data/site-media.json";

const BASE = process.env.WORKS_MEDIA_URL ?? "/works-media";

export function siteMedia(address: string): string {
	const file = address.replace(/^\//, "");
	if (!files.includes(file)) {
		throw new Error(
			`data/site-media.json has no "${file}". Upload the file with: bun tools/site-media/push.ts`,
		);
	}
	return `${BASE}/site/${file}`;
}
