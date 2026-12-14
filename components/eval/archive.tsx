"use client";
import { ShapeStudy } from "@/components/blocks/shape-study";
import { BackButton } from "@/components/ds/back-button";
import { EntryRow } from "@/components/ds/entry-row";
import { Reveal } from "@/components/ds/reveal";
import { SectionLabel } from "@/components/ds/section-label";
import { Section, Shell } from "@/components/ds/shell";
import { StoryCard } from "@/components/ds/story-card";
import { formatPostDate } from "@/lib/blog-utils";
import { type Entry, type Trials, cover, matches, reader } from "@/lib/eval";
import { cn } from "@/lib/utils";
import { ArrowRight, LayoutGrid, List, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Lab } from "./lab";
import { Report } from "./report";
import { Resource, heading } from "./resource";

const views = [
	[false, "List view", List],
	[true, "Card view", LayoutGrid],
] as const;
const filters = [
	["All", "All work"],
	["Model research", "Model research"],
	["Benchmark", "Benchmarks"],
	["Eval", "Evals"],
	["Result", "Results"],
] as const;
function Library({ entries }: { entries: Entry[] }) {
	const ref = useRef<HTMLInputElement>(null);
	const router = useRouter();
	const [filter, setFilter] = useState("All");
	const [query, setQuery] = useState("");
	const [cards, setCards] = useState(true);
	const results = matches(entries, query, filter);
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

	const featured = entries.find((entry) => entry.type === "Result");
	const showFeature = featured && !query.trim() && filter === "All";
	const visible = showFeature ? results.filter((r) => r !== featured) : results;
	return (
		<>
			{showFeature && (
				<Reveal immediate>
					<div className="mb-4 flex items-center justify-between gap-3">
						<SectionLabel>Latest result</SectionLabel>
						<Link
							href="/eval?view=runs"
							className="inline-flex items-center gap-2 text-[13px] text-ink-soft hover:text-ink"
						>
							Run history <ArrowRight size={14} />
						</Link>
					</div>
					<StoryCard
						unoptimized
						featured
						title={featured.title}
						date={formatPostDate(featured.date)}
						label={featured.source}
						summary={featured.summary}
						href={reader(featured.slug)}
						cover={cover(featured.slug)}
					/>
				</Reveal>
			)}
			<div className="mt-14 flex items-baseline justify-between">
				<SectionLabel>Research archive</SectionLabel>
				<span className="text-[13px] text-ink-mute">
					{results.length} {results.length === 1 ? "report" : "reports"}
				</span>
			</div>
			<div className="mt-8 flex items-center gap-3 border-b border-line pb-3 text-ink-soft">
				<Search size={17} aria-hidden />
				<input
					type="search"
					autoComplete="off"
					aria-label="Search reports"
					className="min-w-0 flex-1 bg-transparent font-ui text-[16px] text-ink outline-none placeholder:text-ink-mute"
					ref={ref}
					value={query}
					placeholder="Search reports"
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
					aria-label="Archive view"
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
				aria-label="Filter the archive"
				className="my-5 flex flex-wrap gap-x-4 gap-y-2 text-[13px] sm:gap-5 sm:text-[14px]"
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
					{visible.map((item) => (
						<StoryCard
							unoptimized
							key={item.slug}
							href={reader(item.slug)}
							title={item.title}
							summary={item.summary}
							label={item.type}
							cover={cover(item.slug)}
							date={formatPostDate(item.date)}
						/>
					))}
				</div>
			) : (
				visible.map((item) => (
					<EntryRow
						key={item.slug}
						href={reader(item.slug)}
						title={item.title}
						meta={`${item.type} · ${item.source}`}
					/>
				))
			)}
			{!results.length && (
				<p className="py-6 text-ink-soft">
					No reports match this search.{" "}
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

function Content({ entries, slug }: { entries: Entry[]; slug: string | null }) {
	if (!slug) return <Library entries={entries} />;
	const index = entries.findIndex((item) => item.slug === slug);
	if (index < 0)
		return (
			<p className="py-12">
				This report is unavailable.{" "}
				<Link href="/eval" className="underline">
					Return to the archive
				</Link>
			</p>
		);
	return (
		<Resource<{ body: string }>
			key={slug}
			path={`read?slug=${encodeURIComponent(slug)}`}
		>
			{({ body }) => <Report body={body} entries={entries} index={index} />}
		</Resource>
	);
}
export function Archive() {
	const params = useSearchParams();
	const slug = params.get("read");
	const runs = !slug && ["runs", "lab"].includes(params.get("view") ?? "");
	const key = slug ?? (runs ? "runs" : "archive");
	useEffect(() => {
		if (key && !location.hash) window.scrollTo(0, 0);
	}, [key]);
	return (
		<Section className="overflow-x-clip font-ui">
			<Shell width="column">
				{!slug && (
					<>
						<div className="mb-8 flex flex-wrap items-center justify-between gap-4">
							<BackButton reloadDocument />
							<nav
								aria-label="Eval"
								className="flex items-center gap-6 text-[14px]"
							>
								{(
									[
										[false, "Archive"],
										[true, "Evaluation runs"],
									] as const
								).map(([active, label]) => (
									<Link
										key={String(label)}
										aria-current={active === runs ? "page" : undefined}
										href={active ? "/eval?view=runs" : "/eval"}
										className={cn(
											"inline-flex min-h-9 items-center text-ink-mute transition-colors hover:text-ink",
											active === runs && "text-ink",
										)}
									>
										{label}
									</Link>
								))}
							</nav>
						</div>
						<header className="mb-8">
							<h1 className={heading}>{runs ? "Evaluation runs" : "Eval"}</h1>
							<p className="mt-3 max-w-[620px] text-[15px] leading-relaxed text-ink-mute">
								{runs
									? "Score a routing run and compare its errors with the previous run."
									: "Model research, benchmarks and results from my evaluations."}
							</p>
						</header>
						<ShapeStudy
							study={runs ? "orbit" : "mesh"}
							className="mb-6 h-[160px] sm:h-[200px]"
						/>
					</>
				)}
				{runs ? (
					<Resource<Trials> path="lab">
						{(trials) => <Lab initial={trials} />}
					</Resource>
				) : (
					<Resource<Entry[]> key={key} path="index">
						{(entries) => <Content entries={entries} slug={slug} />}
					</Resource>
				)}
			</Shell>
		</Section>
	);
}
