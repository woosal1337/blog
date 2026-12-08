import { PostCover } from "@/components/blocks/post-cover";
import { PostFooterNav } from "@/components/blocks/post-footer-nav";
import { PostStamp } from "@/components/blocks/post-stamp";
import { formatPostDate, getAllPosts, getAllPostsWithHidden } from "@/lib/blog";

export default async function PostLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	const posts = await getAllPosts();
	const items = posts.map((post) => ({
		slug: post.slug,
		title: post.title,
		line: formatPostDate(post.date),
	}));
	const stampEntries = (await getAllPostsWithHidden()).map((post) => ({
		slug: post.slug,
		date: post.date,
	}));

	return (
		<>
			<div className="detail detail--bleed">
				<div className="detail-media">
					<PostCover />
				</div>
				<article className="detail-text prose min-w-0">
					{children}
					<div className="!mt-4l flex justify-center">
						<PostStamp entries={stampEntries} />
					</div>
				</article>
			</div>
			<PostFooterNav posts={items} />
		</>
	);
}
