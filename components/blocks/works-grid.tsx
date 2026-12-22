"use client";

import { GlassButtonSurface } from "@/components/ds/glass-button";
import { StoryCard } from "@/components/ds/story-card";
import { cn } from "@/lib/utils";
import type { WorkMedia } from "@/lib/works-media";
import { useEffect, useState } from "react";

type Work = {
	href: string;
	title: string;
	summary: string;
	kind: string;
	date: string;
	publishedAt: string;
	cover: WorkMedia;
	coverAlt: string;
};

export function WorksGrid({ works }: { works: Work[] }) {
	const [kind, setKind] = useState<string | null>(null);
	const kinds = [...new Set(works.map((work) => work.kind))];
	// The address keeps the filter, so a swipe back from a work returns to the same list.
	useEffect(() => {
		const saved = new URLSearchParams(window.location.search).get("kind");
		if (works.some((work) => work.kind === saved)) setKind(saved);
	}, [works]);
	const choose = (next: string | null) => {
		setKind(next);
		const query = next ? `?kind=${encodeURIComponent(next)}` : "";
		window.history.replaceState(null, "", window.location.pathname + query);
	};

	const shown = kind ? works.filter((work) => work.kind === kind) : works;

	return (
		<>
			{kinds.length > 1 && (
				<div
					role="group"
					aria-label="Filter by kind"
					className="mb-6 flex flex-wrap gap-2"
				>
					{[null, ...kinds].map((item) => (
						<button
							key={item ?? "all"}
							type="button"
							aria-pressed={kind === item}
							onClick={() => choose(item)}
							data-sound="toggle"
							className="liquid-press inline-block rounded-[999px]"
						>
							<GlassButtonSurface pill>
								<span
									className={cn(
										"grid h-[30px] place-items-center rounded-[999px] px-3 font-ui text-[13.5px]",
										kind === item && "bg-ink text-paper",
									)}
								>
									{item ?? "All"}
								</span>
							</GlassButtonSurface>
						</button>
					))}
				</div>
			)}
			<div className="grid gap-4 md:grid-cols-2">
				{shown.map((work, index) => {
					// An odd count gets a wide first card, so the last row is always full.
					const wide = index === 0 && shown.length % 2 === 1;
					return (
						<div key={work.href} className={wide ? "md:col-span-2" : undefined}>
							<StoryCard
								featured={wide}
								href={work.href}
								title={work.title}
								summary={work.summary}
								label={work.kind}
								date={work.date}
								publishedAt={work.publishedAt}
								media={
									<img
										src={work.cover.src}
										srcSet={work.cover.srcSet}
										sizes={
											wide
												? "(max-width: 768px) 100vw, 632px"
												: "(max-width: 768px) 100vw, 308px"
										}
										alt={work.coverAlt}
										className="absolute inset-0 size-full object-cover [mask-image:linear-gradient(black_72%,transparent)]"
									/>
								}
							/>
						</div>
					);
				})}
			</div>
		</>
	);
}
