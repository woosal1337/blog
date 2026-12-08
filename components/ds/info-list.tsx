import type { ReactNode } from "react";
import { TierLink } from "./smart-link";

/** A list with an indent: each row is a link, then one soft line of text. */
export function InfoList({ children }: { children: ReactNode }) {
	return <ul className="flex flex-col gap-1l pl-indent">{children}</ul>;
}

export function InfoRow({
	href,
	title,
	meta,
	...props
}: { href: string; title: ReactNode; meta?: ReactNode } & Record<
	`data-${string}`,
	string
>) {
	return (
		<li>
			<TierLink href={href} {...props}>
				{title}
			</TierLink>
			{meta && <span className="block text-ink-soft">{meta}</span>}
		</li>
	);
}
