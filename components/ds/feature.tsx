import type { ReactNode } from "react";
import { ButtonLink } from "./smart-link";

/**
 * A home page block: the media from edge to edge, then a text bar with a
 * title, a row of buttons and a short text with an indent.
 */
export function Feature({
	media,
	title,
	links = [],
	children,
}: {
	media: ReactNode;
	title: ReactNode;
	links?: Array<{ href: string; label: string }>;
	children?: ReactNode;
}) {
	return (
		<section>
			{media}
			<div className="px-wide pb-10 pt-1l">
				<h2>{title}</h2>
				{links.length > 0 && (
					<div className="mt-hl flex flex-wrap gap-2u">
						{links.map((link) => (
							<ButtonLink key={link.href} href={link.href}>
								{link.label}
							</ButtonLink>
						))}
					</div>
				)}
				{children && (
					<div className="mt-6 max-w-[62ch] pl-indent md:max-w-[33.333vw]">
						{children}
					</div>
				)}
			</div>
		</section>
	);
}
