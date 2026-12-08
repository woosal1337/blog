import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { SmartLink, TierLink } from "./smart-link";

export type SideLink = { href: string; label: string; active?: boolean };

/** The links in the side column. The open page is black, the others are soft. */
export function SideLinks({ links }: { links: SideLink[] }) {
	return (
		<ul className="flex flex-col gap-[10px]">
			{links.map((link) => (
				<li key={link.href}>
					<TierLink
						href={link.href}
						aria-current={link.active ? "page" : undefined}
						className={cn(
							"[overflow-wrap:anywhere]",
							!link.active && "text-ink-mute",
						)}
					>
						{link.label}
					</TierLink>
				</li>
			))}
		</ul>
	);
}

/**
 * A page of running text: a row of tabs, a side column with links, the text
 * in the center half, and a second side column at the right.
 */
export function TextPage({
	tabs,
	side,
	aside,
	children,
}: {
	tabs?: SideLink[];
	side?: ReactNode;
	aside?: ReactNode;
	children: ReactNode;
}) {
	return (
		<>
			{tabs && (
				<nav className="no-scrollbar mx-wide flex gap-1u overflow-x-auto border-b border-ink">
					{tabs.map((tab) => (
						<SmartLink
							key={tab.href}
							href={tab.href}
							aria-current={tab.active ? "page" : undefined}
							className="tab"
						>
							{tab.label}
						</SmartLink>
					))}
				</nav>
			)}
			<div className="flex flex-col pt-2l md:grid md:grid-cols-[25%_50%_25%] md:items-start">
				<div className="order-2 px-wide pb-2l md:order-none md:sticky md:top-[calc(var(--header-h)+var(--lh))]">
					{side}
				</div>
				<div className="order-1 min-w-0 px-pad pb-4l md:order-none md:pb-6l">
					{children}
				</div>
				<div className="order-3 px-pad pb-2l md:order-none md:sticky md:top-[calc(var(--header-h)+var(--lh))]">
					{aside}
				</div>
			</div>
		</>
	);
}
