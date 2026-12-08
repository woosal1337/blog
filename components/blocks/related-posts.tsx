import { TierLink } from "@/components/ds/smart-link";
import { getAllPosts } from "@/lib/blog";

function overlap(left: string[] = [], right: string[] = []): number {
	const rightTags = new Set(right);
	return left.reduce((score, tag) => score + (rightTags.has(tag) ? 1 : 0), 0);
}

export async function RelatedPosts({ currentSlug }: { currentSlug: string }) {
	const posts = await getAllPosts();
	const current = posts.find((post) => post.slug === currentSlug);
	if (!current) return null;

	const related = posts
		.filter((post) => post.slug !== currentSlug)
		.map((post) => ({
			post,
			score: overlap(current.tags, post.tags),
		}))
		.sort(
			(a, b) =>
				b.score - a.score || +new Date(b.post.date) - +new Date(a.post.date),
		)
		.slice(0, 3)
		.map(({ post }) => post);

	if (related.length === 0) return null;

	return (
		<aside className="not-prose mt-3l" aria-labelledby="related-writing">
			<h2 id="related-writing" className="caps border-t border-ink pt-1l">
				Related writing
			</h2>
			<ul className="flex flex-col gap-1l pl-indent pt-1l">
				{related.map((post) => (
					<li key={post.slug}>
						<TierLink href={`/blog/${post.slug}`}>{post.title}</TierLink>
						<span className="block text-ink-soft">
							{post.seoDescription ?? post.summary}
						</span>
					</li>
				))}
			</ul>
		</aside>
	);
}
