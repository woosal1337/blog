import "server-only";

import fs from "node:fs";
import path from "node:path";
import { slugify } from "./blog-utils";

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
	/** A key of data/works-media.json, for example "contour-mark/chrome". */
	cover: string;
	coverAlt: string;
	/** "contain" shows the whole picture with space around it. */
	coverFit?: "cover" | "contain";
	draft?: boolean;
	hidden?: boolean;
};

export type WorkMeta = WorkFrontmatter & { slug: string };

const WORKS_DIR = path.join(
	process.cwd(),
	"app",
	"(website)",
	"works",
	"(work)",
);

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
				`@/app/(website)/works/(work)/${slug}/page.mdx`
			)) as { meta: WorkFrontmatter };
			return { slug, ...meta };
		}),
	);
	return works
		.filter((work) => !work.draft && !work.hidden)
		.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

/** The sections of a work, for the contents list. */
export function getWorkSections(slug: string): { id: string; text: string }[] {
	const raw = fs.readFileSync(path.join(WORKS_DIR, slug, "page.mdx"), "utf8");
	const titles = [...raw.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
	if (raw.includes("<Approach")) titles.push("How it was made");
	return titles.map((text) => ({ id: slugify(text), text }));
}
