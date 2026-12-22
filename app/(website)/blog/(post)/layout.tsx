import { PostShell } from "@/components/blocks/post-shell";
import { getAllPosts, getAllPostsWithHidden } from "@/lib/blog";

export default async function PostLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	const items = (await getAllPosts()).map(({ slug, title }) => ({
		slug,
		title,
	}));
	const stamps = (await getAllPostsWithHidden()).map(({ slug, date }) => ({
		slug,
		date,
	}));

	return (
		<PostShell base="/blog" items={items} stamps={stamps}>
			{children}
		</PostShell>
	);
}
