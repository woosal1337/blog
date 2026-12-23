import manifest from "@/data/works-media.json";

type ManifestEntry = {
	hash: string;
	bytes?: number;
	width?: number;
	height?: number;
	widths?: number[];
	video?: boolean;
};

export type WorkMedia = {
	src: string;
	srcSet?: string;
	width: number;
	height: number;
	video?: string;
};

// next.config.mjs sends /works-media to the local R2 server. A static export needs WORKS_MEDIA_URL.
const BASE = process.env.WORKS_MEDIA_URL ?? "/works-media";

function find(key: string): ManifestEntry {
	const entry = (manifest as Record<string, ManifestEntry>)[key];
	if (!entry) {
		throw new Error(
			`data/works-media.json has no "${key}". Upload the file with: bun tools/works/push.ts`,
		);
	}
	return entry;
}

/** The web copies of an image or a video. For a video, `src` is the poster. */
export function workMedia(key: string): WorkMedia {
	const { hash, width, height, widths, video } = find(key);
	if (!width || !height || !widths) {
		throw new Error(`"${key}" is a plain file. Use workFile for it.`);
	}
	const stem = `${BASE}/${key}.${hash}`;
	return {
		src: `${stem}.${widths[widths.length - 1]}.webp`,
		srcSet: widths.map((w) => `${stem}.${w}.webp ${w}w`).join(", "),
		width,
		height,
		video: video ? `${stem}.mp4` : undefined,
	};
}

/** A file that visitors download without a change, for example an SVG. */
export function workFile(key: string): { href: string; bytes: number } {
	const { hash, bytes } = find(key);
	if (bytes === undefined) {
		throw new Error(`"${key}" has no download. Upload it with --file.`);
	}
	const dot = key.lastIndexOf(".");
	return {
		href: `${BASE}/${key.slice(0, dot)}.${hash}${key.slice(dot)}`,
		bytes,
	};
}

async function download(url: string, tries = 4): Promise<Buffer> {
	try {
		const response = await fetch(url);
		if (!response.ok) throw new Error(`status ${response.status}`);
		return Buffer.from(await response.arrayBuffer());
	} catch (cause) {
		if (tries === 1) {
			throw new Error(`The build cannot read ${url}`, { cause });
		}
		await new Promise((resolve) => setTimeout(resolve, 1500));
		return download(url, tries - 1);
	}
}

/** The largest web copy of an image, as bytes. The build uses it for the share cards. */
export async function fetchWorkMedia(key: string): Promise<Buffer> {
	const { src } = workMedia(key);
	return download(
		process.env.WORKS_MEDIA_URL
			? src
			: src.replace(BASE, "http://127.0.0.1:3061"),
	);
}
