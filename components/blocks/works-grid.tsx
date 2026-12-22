"use client";

import { WorkCard, type WorkCardProps } from "@/components/ds/work-card";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

export function WorksGrid({ works }: { works: WorkCardProps[] }) {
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
							className={cn(
								"min-h-10 rounded-[999px] border px-4 font-ui text-[13.5px] transition-colors duration-200 ease-house",
								kind === item
									? "border-ink bg-ink text-paper"
									: "border-line text-ink-soft hover:border-line-strong hover:text-ink",
							)}
						>
							{item ?? "All"}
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
							<WorkCard {...work} wide={wide} />
						</div>
					);
				})}
			</div>
		</>
	);
}
