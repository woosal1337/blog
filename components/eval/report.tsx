"use client";

import { PostToc } from "@/components/blocks/post-toc";
import { PostTopBar } from "@/components/blocks/post-top-bar";
import { ReadingProgress } from "@/components/blocks/reading-progress";
import { Tag } from "@/components/ds/tag";
import { formatPostDate, slugify } from "@/lib/blog-utils";
import { type Entry, cover, reader } from "@/lib/eval";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { heading } from "./resource";

export function Report({
	entries,
	index,

	body,
}: { entries: Entry[]; index: number; body: string }) {
	const item = entries[index];
	const previous = entries[index - 1];
	const next = entries[index + 1];
	useEffect(() => {
		if (location.hash)
			document.getElementById(location.hash.slice(1))?.scrollIntoView();
	}, []);
	return (
		<div className="relative">
			<ReadingProgress />
			<aside className="absolute right-full top-0 hidden h-full w-[260px] pr-14 xl:block">
				<div className="sticky top-24">
					<PostToc />
				</div>
			</aside>
			<PostTopBar backHref="/eval" backLabel="Back to the archive" />
			<article className="min-w-0 [overflow-wrap:anywhere]">
				<header className="mb-10">
					<div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-mute">
						<time dateTime={item.date}>{formatPostDate(item.date)}</time> ·{" "}
						{Math.max(1, Math.round(body.split(/\s+/).length / 220))} min read ·{" "}
						<Link href="/eval" className="hover:text-ink">
							{item.source}
						</Link>
					</div>
					<h1 className={`${heading} mt-4`}>{item.title}</h1>
					<div className="mt-5">
						<Tag>{item.type}</Tag>
					</div>
					<div className="relative mt-8 aspect-[1200/628] overflow-hidden rounded-[14px] border border-line bg-[#0a0a0a]">
						<Image
							fill
							unoptimized
							src={cover(item.slug)}
							alt=""
							className="object-cover"
						/>
					</div>
				</header>
				<div className="text-[16px] leading-[1.72] text-ink-soft [&_p]:my-5 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5 [&_li]:mt-2 [&_blockquote]:my-7 [&_blockquote]:border-l [&_blockquote]:border-line [&_blockquote]:pl-5 [&_blockquote]:font-serif [&_blockquote]:italic [&_code]:rounded-[5px] [&_code]:border [&_code]:border-line [&_code]:px-1.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-ink [&_pre]:overflow-x-auto [&_pre]:rounded-[12px] [&_pre]:border [&_pre]:border-line [&_pre]:p-4 [&_pre_code]:border-0 [&_a]:text-ink [&_a]:underline [&_a]:decoration-line [&_a]:underline-offset-[3px] hover:[&_a]:decoration-ink-soft">
					<Markdown
						remarkPlugins={[remarkGfm]}
						skipHtml
						disallowedElements={["img"]}
						components={{
							table: ({ children }) => (
								<div className="my-7 overflow-x-auto rounded-[12px] border border-line">
									<table className="w-full text-left font-ui text-[14px]">
										{children}
									</table>
								</div>
							),
							th: ({ children }) => (
								<th
									data-verbatim=""
									className="whitespace-nowrap border-b border-line bg-white/[0.035] p-3 font-medium text-ink"
								>
									{children}
								</th>
							),
							td: ({ children }) => (
								<td
									data-verbatim=""
									className="border-b border-line p-3 align-top tabular-nums"
								>
									{children}
								</td>
							),
							code: ({ children }) => <code data-verbatim="">{children}</code>,
							h2: ({ children }) => (
								<h2
									id={slugify(String(children))}
									className="mb-3 mt-12 scroll-mt-24 text-[19px] font-semibold tracking-tight text-ink"
								>
									{children}
								</h2>
							),
							a: ({ href, children }) =>
								entries.some((r) => href === `${r.slug}.md`) ? (
									<Link href={reader(href?.slice(0, -3) ?? "")}>
										{children}
									</Link>
								) : href?.startsWith("https://") ? (
									<a href={href} rel="noreferrer noopener" target="_blank">
										{children}
									</a>
								) : (
									<>{children}</>
								),
						}}
					>
						{body}
					</Markdown>
				</div>
			</article>
			<nav
				aria-label="Reports"
				className="mt-16 grid grid-cols-2 gap-6 border-t border-line pt-8 text-[14px] text-ink-soft"
			>
				<Link
					className="hover:text-ink"
					href={previous ? reader(previous.slug) : "/eval"}
				>
					<span className="block text-[12px] text-ink-mute">
						← {previous ? "Previous report" : "Archive"}
					</span>
					{previous?.title ?? "All work"}
				</Link>
				<Link
					className="text-right hover:text-ink"
					href={next ? reader(next.slug) : "/eval"}
				>
					<span className="block text-[12px] text-ink-mute">
						{next ? "Next report" : "Archive"} →
					</span>
					{next?.title ?? "All reports"}
				</Link>
			</nav>
		</div>
	);
}
