import "server-only";

import fs from "node:fs";
import path from "node:path";

export const WORK_KINDS = {
	brand: "Brand guide",
	design: "Design",
	art: "Art",
	image: "Images",
	video: "Video",
	research: "Research",
} as const;

export type WorkFrontmatter = {
	title: string;
	date: string;
	kind: keyof typeof WORK_KINDS;
	summary: string;
	seoDescription?: string;
	/** A key of data/works-media.json, for example "contour-mark/chrome". */
	cover: string;
	coverAlt: string;
	tags?: string[];
	draft?: boolean;
	hidden?: boolean;
};

export type WorkMeta = WorkFrontmatter & { slug: string };

const WORKS_DIR = path.join(process.cwd(), "app", "(website)", "lab", "(work)");

export async function getAllWorks(): Promise<WorkMeta[]> {
	const slugs = fs
		.readdirSync(WORKS_DIR, { withFileTypes: true })
		.filter(
			(entry) =>
				entry.isDirectory() &&
				fs.existsSync(path.join(WORKS_DIR, entry.name, "page.mdx")),
		)
		.map((entry) => entry.name);
	const works = await Promise.all(
		slugs.map(async (slug) => {
			const { meta } = (await import(
				`@/app/(website)/lab/(work)/${slug}/page.mdx`
			)) as { meta: WorkFrontmatter };
			return { slug, ...meta };
		}),
	);
	return works
		.filter((work) => !work.draft && !work.hidden)
		.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}
