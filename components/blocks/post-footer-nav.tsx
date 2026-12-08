"use client";

import { Tile } from "@/components/ds/tile";
import { usePathname } from "next/navigation";

export type PostNavItem = {
	slug: string;
	title: string;
	line: string;
};

const ROW = 4;

/** The row below a post: the posts nearest to it in time. */
export function PostFooterNav({ posts }: { posts: PostNavItem[] }) {
	const slug = usePathname().split("/").filter(Boolean).pop();
	const index = posts.findIndex((post) => post.slug === slug);
	if (index < 0) return null;

	const start = Math.max(0, Math.min(index - 2, posts.length - ROW - 1));
	const near = posts
		.slice(start, start + ROW + 1)
		.filter((post) => post.slug !== slug)
		.slice(0, ROW);
	if (near.length === 0) return null;

	return (
		<section className="after-detail">
			<h2 className="caps px-pad py-1l">More writing</h2>
			<div className="tiles">
				{near.map((post) => (
					<Tile
						key={post.slug}
						href={`/blog/${post.slug}`}
						name={post.title}
						line={post.line}
						image={`/blog-cover/${post.slug}`}
					/>
				))}
			</div>
		</section>
	);
}
