"use client";

import { Tag } from "@/components/ds/tag";
import { formatPostDate, formatTag } from "@/lib/blog-utils";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface PostMetaProps {
	meta: {
		title: string;
		date: string;
		updated?: string;
		summary: string;
		/** Shows in place of the reading time, for example "Brand guide". */
		kind?: string;
		tags?: string[];
		readingMinutes?: number;
		cover?: string;
		coverAlt?: string;
	};
	/** A cover that is not an image file of the site. */
	children?: React.ReactNode;
}

const WORDS_PER_MINUTE = 220;

export function PostMeta({ meta, children }: PostMetaProps) {
	const [readingMinutes, setReadingMinutes] = useState<number | undefined>(
		meta.readingMinutes,
	);

	useEffect(() => {
		if (meta.readingMinutes || meta.kind) return;
		const article = document.querySelector("article");
		if (!article) return;
		const text = article.textContent ?? "";
		const words = text.trim().split(/\s+/).filter(Boolean).length;
		setReadingMinutes(Math.max(1, Math.round(words / WORDS_PER_MINUTE)));
	}, [meta.readingMinutes, meta.kind]);

	return (
		<header className="not-prose mb-10">
			<p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-ui text-[13px] text-ink-mute">
				<time dateTime={meta.date}>{formatPostDate(meta.date)}</time>
				{meta.updated && meta.updated !== meta.date ? (
					<>
						<span className="text-line">·</span>
						<span>
							Updated{" "}
							<time dateTime={meta.updated}>
								{formatPostDate(meta.updated)}
							</time>
						</span>
					</>
				) : null}
				{meta.kind ? (
					<>
						<span className="text-line">·</span>
						<span>{meta.kind}</span>
					</>
				) : null}
				{readingMinutes ? (
					<>
						<span className="text-line">·</span>
						<span>{readingMinutes} min read</span>
					</>
				) : null}
				<span className="text-line">·</span>
				<Link
					href="/about"
					rel="author"
					className="text-ink-mute transition-colors duration-200 ease-house hover:text-ink"
				>
					ege (e/acc)
				</Link>
			</p>
			<h1 className="mt-4 font-ui text-[clamp(26px,4vw,34px)] font-semibold leading-[1.12] tracking-tight text-ink">
				{meta.title}
			</h1>
			{meta.tags && meta.tags.length > 0 && (
				<div className="mt-5 flex flex-wrap gap-2">
					{meta.tags.map((tag) => (
						<Tag key={tag}>{formatTag(tag)}</Tag>
					))}
				</div>
			)}
			{meta.cover ? (
				<div className="relative mt-8 aspect-[1200/628] overflow-hidden rounded-[14px] border border-line bg-paper-2">
					<Image
						src={meta.cover}
						alt={meta.coverAlt ?? meta.title}
						fill
						priority
						sizes="(max-width: 1024px) 100vw, 680px"
						className="object-cover"
					/>
				</div>
			) : null}
			{children}
		</header>
	);
}
