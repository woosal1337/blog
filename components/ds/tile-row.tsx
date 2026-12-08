import type { ReactNode } from "react";
import { Tier } from "./glyphs";
import { SmartLink } from "./smart-link";

export type RowTile = {
	href: string;
	label: string;
	image: string;
	alt?: string;
	position?: string;
	imageClassName?: string;
};

/**
 * A titled row of 2:3 tiles. Four tiles fill the row on the desktop. More
 * tiles, or a phone, make the row scroll to the side.
 */
export function TileRow({
	title,
	items,
	action,
}: { title: ReactNode; items: RowTile[]; action?: ReactNode }) {
	return (
		<section className="py-10">
			<div className="flex items-baseline justify-between gap-2u px-wide pb-1l">
				<h2>{title}</h2>
				{action}
			</div>
			<div className="no-scrollbar flex snap-x gap-2u overflow-x-auto px-wide [scroll-padding-inline:var(--pad-wide)] md:gap-5u">
				{items.map((item) => (
					<SmartLink
						key={item.href}
						href={item.href}
						className="w-[52vw] flex-none snap-start md:w-[calc((100vw-var(--pad-wide)*5)/4)]"
					>
						<span className="media aspect-[2/3]">
							<img
								src={item.image}
								alt={item.alt ?? ""}
								loading="lazy"
								decoding="async"
								style={{ objectPosition: item.position }}
								className={item.imageClassName}
							/>
						</span>
						<span className="caps flex py-1l">
							<Tier />
							<span className="line-clamp-2">{item.label}</span>
						</span>
					</SmartLink>
				))}
			</div>
		</section>
	);
}
