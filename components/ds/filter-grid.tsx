"use client";

import { type ReactNode, useState } from "react";
import { ListHeader } from "./list-header";
import { Tile, type TileProps } from "./tile";

export type GridItem = TileProps & { id: string; keys?: string[] };

const chip =
	"caps flex-none whitespace-nowrap aria-pressed:underline aria-[pressed=false]:text-ink-mute";

/** A list page: the title bar, the filters, and the grid of tiles. */
export function FilterGrid({
	title,
	intro,
	filters = [],
	items,
}: {
	title: string;
	intro?: ReactNode;
	filters?: Array<{ key: string; label: string }>;
	items: GridItem[];
}) {
	const [active, setActive] = useState<string | null>(null);
	const shown = active
		? items.filter((item) => item.keys?.includes(active))
		: items;

	return (
		<>
			<ListHeader title={title} intro={intro}>
				{filters.length > 0 && (
					<>
						<button
							type="button"
							aria-pressed={active === null}
							onClick={() => setActive(null)}
							className={chip}
						>
							All
						</button>
						{filters.map((filter) => (
							<button
								key={filter.key}
								type="button"
								aria-pressed={active === filter.key}
								onClick={() => setActive(filter.key)}
								className={chip}
							>
								{filter.label}
							</button>
						))}
					</>
				)}
			</ListHeader>
			<div className="tiles">
				{shown.map(({ id, keys, ...tile }, index) => (
					<Tile key={id} eager={index < 4} {...tile} />
				))}
			</div>
		</>
	);
}
