"use client";

import { PostToc } from "@/components/blocks/post-toc";
import { PostTopBar } from "@/components/blocks/post-top-bar";
import { ReadingProgress } from "@/components/blocks/reading-progress";
import { Tag } from "@/components/ds/tag";
import { formatPostDate, slugify } from "@/lib/blog-utils";
import {
	AccessError,
	type Entry,
	type Note,
	cover,
	reader,
	request,
} from "@/lib/eval";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Markdown from "react-markdown";
import { Renew, card, heading, input, primary, secondary } from "./resource";

const drafts = new Map<string, { note: Note; text: string }>();
function warn(e: BeforeUnloadEvent) {
	e.preventDefault();
	e.returnValue = true;
}
function remember(id: string, note: Note, text: string) {
	if (text === note.text) drafts.delete(id);
	else drafts.set(id, { note, text });
	if (drafts.size) window.addEventListener("beforeunload", warn);
	else window.removeEventListener("beforeunload", warn);
}
function Editor({ item, initial }: { item: Entry; initial: Note }) {
	const [note, setNote] = useState(
		() => drafts.get(item.slug)?.note ?? initial,
	);
	const [text, setText] = useState(
		() => drafts.get(item.slug)?.text ?? initial.text,
	);
	const [status, setStatus] = useState("");
	const [pending, setPending] = useState(false);
	const complete = !!note.completed;
	async function save(done: boolean) {
		setPending(true);
		try {
			const saved = await request<Note>("notes", {
				slug: item.slug,
				revision: note.revision,
				text,
				done,
			});
			remember(item.slug, saved, saved.text);
			setNote(saved);
			setText(saved.text);
			setStatus(
				done !== complete
					? done
						? "Lesson complete."
						: "Lesson reopened."
					: "Note saved.",
			);
		} catch (error) {
			setStatus(
				error instanceof AccessError && error.status === 409
					? "Another tab saved a newer note. Copy your draft before you reload."
					: "retry",
			);
		} finally {
			setPending(false);
		}
	}
	return (
		<section id="notes" className={`${card} mt-16 scroll-mt-16`}>
			<h2 id="my-notes" className="text-[17px] font-medium">
				<label htmlFor="draft">My notes</label>
			</h2>
			<p className="mt-2 text-[14px] text-ink-soft">{item.prompt}</p>
			<textarea
				id="draft"
				data-verbatim=""
				className={input}
				rows={6}
				value={text}
				maxLength={20000}
				placeholder="What did you learn?"
				readOnly={pending}
				onChange={(event) => {
					const value = event.target.value;
					remember(item.slug, note, value);
					setText(value);
					setStatus("");
				}}
			/>
			<div className="mt-4 flex flex-wrap justify-between gap-3">
				<button
					type="button"
					className={secondary}
					disabled={pending || text === note.text}
					onClick={() => save(complete)}
				>
					Save note
				</button>
				<button
					type="button"
					className={primary}
					disabled={pending}
					onClick={() => save(!complete)}
				>
					{complete ? "Reopen lesson" : "Mark complete"}
				</button>
			</div>
			<div role="status" className="mt-2 text-[13px] text-ink-soft">
				{pending ? (
					"Saving…"
				) : status === "retry" ? (
					<Renew />
				) : (
					status ||
					(text !== note.text
						? "Unsaved changes."
						: complete
							? "Lesson complete."
							: "")
				)}
			</div>
		</section>
	);
}

export function Lesson({
	entries,
	index,
	note,
	body,
}: { entries: Entry[]; index: number; note: Note; body: string }) {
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
			<PostTopBar backHref="/eval" backLabel="Back to the library" />
			<article className="min-w-0 [overflow-wrap:anywhere]">
				<header className="mb-10">
					<div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-mute">
						<time dateTime={item.date}>{formatPostDate(item.date)}</time> ·{" "}
						{Math.max(1, Math.round(body.split(/\s+/).length / 220))} min read ·{" "}
						<Link href="/eval?view=study" className="hover:text-ink">
							Lesson {index + 1} of {entries.length}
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
						skipHtml
						disallowedElements={["img"]}
						components={{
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
								href === "../experiments/routing/README.md" ? (
									<Link href="/eval?view=lab">{children}</Link>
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
				{item.type === "Experiment" && (
					<Link href="/eval?view=lab" className={secondary}>
						Open the lab
					</Link>
				)}
				<Editor item={item} initial={note} />
			</article>
			<nav
				aria-label="Lessons"
				className="mt-16 grid grid-cols-2 gap-6 border-t border-line pt-8 text-[14px] text-ink-soft"
			>
				<Link
					className="hover:text-ink"
					href={previous ? reader(previous.slug) : "/eval"}
				>
					<span className="block text-[12px] text-ink-mute">
						← {previous ? "Previous lesson" : "Library"}
					</span>
					{previous?.title ?? "All work"}
				</Link>
				<Link
					className="text-right hover:text-ink"
					href={next ? reader(next.slug) : "/eval?view=study"}
				>
					<span className="block text-[12px] text-ink-mute">
						{next ? "Next lesson" : "Review"} →
					</span>
					{next?.title ?? "Study path"}
				</Link>
			</nav>
		</div>
	);
}
