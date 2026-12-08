import { Diamond } from "@/components/ds/glyphs";
import { getAllPostsWithHidden, getHeadings } from "@/lib/blog";
import { formatPostDate, formatTag } from "@/lib/blog-utils";
import Link from "next/link";

interface PostMetaProps {
	meta: {
		title: string;
		date: string;
		updated?: string;
		summary: string;
		tags?: string[];
		readingMinutes?: number;
		cover?: string;
		coverAlt?: string;
	};
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * The head of a post: the title, one line of facts, the summary, then the
 * sections as lettered links. The cover is in the left column of the layout.
 */
export async function PostMeta({ meta }: PostMetaProps) {
	const post = (await getAllPostsWithHidden()).find(
		(item) => item.title === meta.title,
	);
	const minutes = meta.readingMinutes ?? post?.readingMinutes;
	const sections = post
		? getHeadings(post.slug)
				.filter((heading) => heading.level === 2)
				.slice(0, LETTERS.length)
		: [];

	return (
		<header className="not-prose !max-w-none pb-1l">
			<h1 className="caps">{meta.title}</h1>
			<p className="text-ink-soft">
				<time dateTime={meta.date}>{formatPostDate(meta.date)}</time>
				{meta.updated && meta.updated !== meta.date ? (
					<>
						{" · Updated "}
						<time dateTime={meta.updated}>{formatPostDate(meta.updated)}</time>
					</>
				) : null}
				{minutes ? ` · ${minutes} min read` : null}
				{" · "}
				<Link href="/about" rel="author" className="link">
					ege (e/acc)
				</Link>
			</p>
			<p className="mt-1l max-w-[60ch] pl-indent">{meta.summary}</p>
			{sections.length > 0 && (
				<ul className="mt-1l pl-indent">
					{sections.map((section, index) => (
						<li key={section.id}>
							<a
								href={`#${section.id}`}
								className="flex min-h-[27px] items-center md:min-h-6"
							>
								<Diamond />
								<span className="line-clamp-1">
									{LETTERS[index]}·{section.text} »
								</span>
							</a>
						</li>
					))}
				</ul>
			)}
			{meta.tags && meta.tags.length > 0 && (
				<Link
					href="/blog"
					className="mt-1l flex items-center justify-between gap-2u border-y border-ink py-1l"
				>
					<span>{meta.tags.map((tag) => formatTag(tag)).join(", ")}</span>
					<span aria-hidden="true">»</span>
				</Link>
			)}
		</header>
	);
}
