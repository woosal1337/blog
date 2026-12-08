import { FilterGrid } from "@/components/ds/filter-grid";
import { BlogIndexJsonLd } from "@/components/seo/json-ld";
import { formatPostDate, formatTag, getAllPosts } from "@/lib/blog";
import { createPageMetadata } from "@/lib/seo";
import { isNew } from "@/lib/utils";

export const metadata = createPageMetadata({
	title: "AI Engineering, Agents & Local-First Tools",
	description:
		"Essays by AI engineer ege (e/acc) on AI agents, context engineering, local-first software, developer tools, memory systems, and applied research.",
	socialDescription:
		"Essays on AI agents, context engineering, local-first software, developer tools, and applied research.",
	path: "/blog",
});

const MAX_FILTERS = 7;

export default async function BlogIndexPage() {
	const posts = await getAllPosts();

	const counts = new Map<string, number>();
	for (const post of posts) {
		for (const tag of post.tags ?? []) {
			counts.set(tag, (counts.get(tag) ?? 0) + 1);
		}
	}
	const filters = [...counts.entries()]
		.filter(([, count]) => count > 1)
		.sort((a, b) => b[1] - a[1])
		.slice(0, MAX_FILTERS)
		.map(([key]) => ({ key, label: formatTag(key) ?? key }));

	return (
		<>
			<BlogIndexJsonLd posts={posts} />
			<FilterGrid
				title="Writing on AI systems and tools"
				intro={
					posts.length === 0
						? "No entries yet. Drop an MDX file under app/(website)/blog/(post)/ to publish your first post."
						: "Essays on AI agents, context engineering, local-first software, developer tools, memory systems, and applied research."
				}
				filters={filters}
				items={posts.map((post) => ({
					id: post.slug,
					keys: post.tags,
					href: `/blog/${post.slug}`,
					name: post.title,
					line: [formatPostDate(post.date), formatTag(post.tags?.[0])]
						.filter(Boolean)
						.join(" · "),
					image: post.cover,
					alt: post.coverAlt ?? "",
					mark: isNew(post.date) ? "New" : undefined,
				}))}
			/>
		</>
	);
}
