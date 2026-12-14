"use client";
import { ShapeStudy } from "@/components/blocks/shape-study";
import { BackButton } from "@/components/ds/back-button";
import { EntryRow } from "@/components/ds/entry-row";
import { Reveal } from "@/components/ds/reveal";
import { SectionLabel } from "@/components/ds/section-label";
import { Section, Shell } from "@/components/ds/shell";
import { StoryCard } from "@/components/ds/story-card";
import { formatPostDate } from "@/lib/blog-utils";
import {
	type Entry,
	type Note,
	type Trials,
	cover,
	matches,
	reader,
} from "@/lib/eval";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, LayoutGrid, List, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Lab } from "./lab";
import { Lesson } from "./lesson";
import { Resource, card, heading, secondary } from "./resource";

const pages = [
	{
		id: "library",
		label: "Library",
		title: "Eval",
		summary: "My research notes and experiments on how to test AI systems.",
		study: "mesh",
	},
	{
		id: "study",
		label: "Study path",
		title: "Study path",
		summary: "Follow the lessons in order. Return to the first open question.",
		study: "ribbons",
	},
	{
		id: "journal",
		label: "Journal",
		title: "Journal",
		summary: "My notes, starting with the most recent edit.",
		study: "rings",
	},
	{
		id: "lab",
		label: "Lab",
		title: "Evaluation lab",
		summary: "Score a set of predictions and compare the mistakes across runs.",
		study: "orbit",
	},
] as const;
const views = [
	[false, "List view", List],
	[true, "Card view", LayoutGrid],
] as const;
const filters = [
	["All", "All work"],
	["Research", "Research"],
	["Note", "Notes"],
	["Experiment", "Experiments"],
] as const;
function rows(entries: Entry[], numbered = false) {
	return entries.map((item, index) => (
		<EntryRow
			key={item.slug}
			href={reader(item.slug)}
			title={item.title}
			icon={
				item.completed ? (
					<Check size={16} aria-label="Complete" />
				) : numbered ? (
					<span className="font-mono text-[12px]">
						{String(index + 1).padStart(2, "0")}
					</span>
				) : undefined
			}
			meta={
				numbered
					? item.completed
						? `Completed ${formatPostDate(item.completed)}`
						: item.summary
					: `${item.type} · ${formatPostDate(item.date)}${item.hasNote ? " · Saved note" : ""}`
			}
		/>
	));
}

function Library({ entries }: { entries: Entry[] }) {
	const ref = useRef<HTMLInputElement>(null);
	const router = useRouter();
	const [filter, setFilter] = useState("All");
	const [query, setQuery] = useState("");
	const [cards, setCards] = useState(false);
	const results = matches(entries, query, filter);
	const next = entries.find((e) => !e.completed);
	const count = entries.filter((e) => e.completed).length;
	const current = next ?? entries[0];
	useEffect(() => {
		function shortcut(e: KeyboardEvent) {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				ref.current?.focus();
				ref.current?.select();
			}
		}
		document.addEventListener("keydown", shortcut);
		return () => document.removeEventListener("keydown", shortcut);
	}, []);
	return (
		<>
			{current && (
				<Reveal immediate>
					<div className="mb-4 flex items-center justify-between gap-3">
						<SectionLabel>
							{next
								? count
									? "Resume study"
									: "Start learning"
								: "Review lessons"}
						</SectionLabel>
						<Link
							href="/eval?view=study"
							className="inline-flex items-center gap-2 text-[13px] text-ink-soft hover:text-ink"
						>
							{count} of {entries.length} complete <ArrowRight size={14} />
						</Link>
					</div>
					<StoryCard
						featured
						href={reader(current.slug)}
						title={current.title}
						summary={current.summary}
						label={current.type}
						date={formatPostDate(current.date)}
						cover={cover(current.slug)}
					/>
				</Reveal>
			)}
			<div className="mt-16 flex items-center gap-3 border-b border-line pb-3 text-ink-soft">
				<Search size={17} aria-hidden />
				<input
					type="search"
					autoComplete="off"
					aria-label="Search my work"
					className="min-w-0 flex-1 bg-transparent font-ui text-[16px] text-ink outline-none placeholder:text-ink-mute"
					ref={ref}
					value={query}
					placeholder="Search my work"
					onChange={(e) => setQuery(e.target.value)}
					aria-keyshortcuts="Control+k Meta+k"
					onKeyDown={(e) => {
						if (e.key === "Enter" && !e.nativeEvent.isComposing && results[0]) {
							e.preventDefault();
							router.push(reader(results[0].slug));
						}
						if (e.key === "Escape") {
							setQuery("");
							ref.current?.blur();
						}
					}}
				/>
				{query ? (
					<button
						type="button"
						aria-label="Clear search"
						onClick={() => {
							setQuery("");
							ref.current?.focus();
						}}
					>
						<X size={16} />
					</button>
				) : (
					<kbd className="hidden text-xs text-ink-mute sm:inline">⌘ K</kbd>
				)}
				<div
					role="group"
					aria-label="Library view"
					className="flex gap-1 border-l border-line pl-2"
				>
					{views.map(([grid, label, Icon]) => (
						<button
							key={label}
							aria-label={label}
							aria-pressed={cards === grid}
							type="button"
							onClick={() => setCards(grid)}
							data-sound="toggle"
							className="grid size-9 place-items-center rounded-[8px] text-ink-mute transition-colors hover:text-ink-soft aria-pressed:bg-white/[0.06] aria-pressed:text-ink"
						>
							<Icon size={16} aria-hidden />
						</button>
					))}
				</div>
			</div>
			<div
				role="group"
				aria-label="Filter the library"
				className="my-5 flex flex-wrap gap-x-4 gap-y-2 text-[13px] sm:gap-6 sm:text-[14px]"
			>
				{filters.map(([value, label]) => (
					<button
						key={value}
						type="button"
						aria-pressed={filter === value}
						className="min-h-8 text-ink-mute transition-colors duration-200 ease-house hover:text-ink-soft aria-pressed:text-ink"
						onClick={() => setFilter(value)}
					>
						{label}
					</button>
				))}
			</div>
			<p className="sr-only" role="status">
				{results.length} results
			</p>
			{cards ? (
				<div className="grid gap-4 md:grid-cols-2">
					{results.map((item) => (
						<StoryCard
							key={item.slug}
							href={reader(item.slug)}
							title={item.title}
							label={item.completed ? `${item.type} · Complete` : item.type}
							cover={cover(item.slug)}
							date={formatPostDate(item.date)}
							summary={item.summary}
						/>
					))}
				</div>
			) : (
				rows(results)
			)}
			{!results.length && (
				<p className="py-6 text-ink-soft">
					No entries match this search.{" "}
					<button
						type="button"
						className="underline underline-offset-4"
						onClick={() => {
							setQuery("");
							setFilter("All");
							ref.current?.focus();
						}}
					>
						Clear search
					</button>
				</p>
			)}
		</>
	);
}
function Journal({
	entries,
	notes,
}: { entries: Entry[]; notes: (Note & { slug: string })[] }) {
	if (!notes.length)
		return (
			<div className={card}>
				<SectionLabel>Your first note</SectionLabel>
				<p className="my-4 text-ink-soft">
					{entries.find((e) => !e.completed)?.prompt ??
						"Select a lesson to add your first note."}
				</p>
				<Link href="/eval?view=study" className={secondary}>
					Open the study path <ArrowRight size={16} />
				</Link>
			</div>
		);
	return (
		<div className="space-y-4">
			{notes.map((note) => (
				<section key={note.slug} className={card}>
					{note.updated && (
						<time dateTime={note.updated} className="text-[13px] text-ink-mute">
							{formatPostDate(note.updated)}
						</time>
					)}
					<h2 className="mt-1 text-[17px] font-medium">
						<Link
							className="hover:underline"
							href={`${reader(note.slug)}#notes`}
						>
							{entries.find((e) => e.slug === note.slug)?.title}
						</Link>
					</h2>
					<p
						data-verbatim=""
						className="mt-3 whitespace-pre-wrap text-[16px] text-ink-soft [overflow-wrap:anywhere]"
					>
						{note.text}
					</p>
				</section>
			))}
		</div>
	);
}
function Workspace({
	entries,
	view,
	slug,
}: { entries: Entry[]; view: string; slug: string | null }) {
	const page = pages.find((p) => p.id === view) ?? pages[0];
	if (slug) {
		const index = entries.findIndex((e) => e.slug === slug);
		return index < 0 ? (
			<p className="py-12">
				This lesson is unavailable.{" "}
				<Link href="/eval" className="underline">
					Return to the library
				</Link>
			</p>
		) : (
			<Resource<{ note: Note; body: string }>
				key={slug}
				path={`read?slug=${encodeURIComponent(slug)}`}
			>
				{(data) => <Lesson entries={entries} index={index} {...data} />}
			</Resource>
		);
	}
	const open = entries.find((e) => !e.completed);
	return (
		<>
			<header className="mb-8">
				<h1 className={heading}>{page.title}</h1>
				<p className="mt-3 max-w-[620px] text-[15px] leading-relaxed text-ink-mute">
					{page.summary}
				</p>
			</header>
			<ShapeStudy study={page.study} className="mb-6 h-[160px] sm:h-[200px]" />
			{page.id === "library" && <Library entries={entries} />}
			{page.id === "study" && (
				<>
					<div className="mb-7 flex flex-wrap items-center justify-between gap-4">
						<SectionLabel>
							{entries.filter((e) => e.completed).length} of {entries.length}{" "}
							complete
						</SectionLabel>
						{open && (
							<Link href={reader(open.slug)} className={secondary}>
								Resume study <ArrowRight size={16} />
							</Link>
						)}
					</div>
					{rows(entries, true)}
				</>
			)}
			{page.id === "journal" && (
				<Resource<(Note & { slug: string })[]> path="notes">
					{(notes) => <Journal entries={entries} notes={notes} />}
				</Resource>
			)}
			{page.id === "lab" && (
				<Resource<Trials> path="lab">
					{(trials) => <Lab initial={trials} />}
				</Resource>
			)}
		</>
	);
}

export function Notebook() {
	const params = useSearchParams();
	const view = params.get("view") ?? "library";
	const slug = params.get("read");
	const key = slug ? `read:${slug}` : view;
	useEffect(() => {
		if (key && !location.hash) window.scrollTo(0, 0);
	}, [key]);
	return (
		<Section className="overflow-x-clip font-ui">
			<Shell width="column">
				{!slug && (
					<div className="mb-8 flex flex-wrap items-center justify-between gap-4">
						<BackButton />
						<nav
							aria-label="Eval"
							className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] sm:gap-x-6 sm:text-[14px]"
						>
							{pages.map((p) => (
								<Link
									key={p.id}
									aria-current={view === p.id ? "page" : undefined}
									href={p.id === "library" ? "/eval" : `/eval?view=${p.id}`}
									className={cn(
										"inline-flex min-h-9 items-center text-ink-mute transition-colors duration-200 ease-house hover:text-ink",
										view === p.id && "text-ink",
									)}
								>
									{p.label}
								</Link>
							))}
						</nav>
					</div>
				)}
				<Resource<Entry[]> path="index" key={key}>
					{(entries) => <Workspace entries={entries} slug={slug} view={view} />}
				</Resource>
			</Shell>
		</Section>
	);
}
