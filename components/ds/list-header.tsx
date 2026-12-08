import type { ReactNode } from "react";

/** The title bar of a list page. `children` is the row of filters. */
export function ListHeader({
	title,
	intro,
	children,
}: { title: string; intro?: ReactNode; children?: ReactNode }) {
	return (
		<div className="px-wide pb-1l pt-hl">
			<h1 className="caps">{title}</h1>
			{intro && <p className="mt-hl max-w-[62ch] text-ink-soft">{intro}</p>}
			{children && (
				<div className="no-scrollbar -mx-wide mt-1l flex gap-x-3u overflow-x-auto px-wide md:justify-end">
					{children}
				</div>
			)}
		</div>
	);
}
