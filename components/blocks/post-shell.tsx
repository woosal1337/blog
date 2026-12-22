import {
	PostFooterNav,
	type PostNavItem,
} from "@/components/blocks/post-footer-nav";
import { PostStamp } from "@/components/blocks/post-stamp";
import { PostToc } from "@/components/blocks/post-toc";
import { PostTopBar } from "@/components/blocks/post-top-bar";
import { ReadingProgress } from "@/components/blocks/reading-progress";

type PostShellProps = {
	/** The path in front of each slug, for the previous and next links. */
	base: "/blog" | "/works";
	back?: { href: string; label: string };
	items: PostNavItem[];
	stamps: { slug: string; date: string }[];
	children: React.ReactNode;
};

/** The frame of a blog post and of a work: top bar, contents, stamp, previous and next. */
export function PostShell({
	base,
	back,
	items,
	stamps,
	children,
}: PostShellProps) {
	return (
		<>
			<ReadingProgress />
			<div className="overflow-x-clip">
				<div className="relative mx-auto max-w-column px-6 py-14 sm:py-20">
					<aside className="absolute right-full top-0 hidden h-full w-[260px] pr-10 xl:block">
						<div className="sticky top-24">
							<PostToc />
						</div>
					</aside>
					<PostTopBar back={back} />
					<article className="w-full min-w-0">
						{children}
						<div className="mt-20 flex justify-center">
							<PostStamp entries={stamps} />
						</div>
					</article>
				</div>
			</div>
			<PostFooterNav posts={items} base={base} />
		</>
	);
}
