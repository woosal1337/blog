"use client";

import { cn } from "@/lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconBack, IconClose, IconMenu, IconSearch, Tier } from "./glyphs";
import { SheetDialogContent } from "./sheet-dialog";
import { SmartLink, TierLink } from "./smart-link";
import { WORDMARK } from "./wordmark";

export type MenuLink = { label: string; href: string };
export type MenuColumn = { title: string; links: MenuLink[]; more?: MenuLink };
export type MenuSection = MenuLink & { columns?: MenuColumn[] };
export type MenuData = {
	sections: MenuSection[];
	elsewhere: MenuLink[];
	/** Each page that the search can find. `kind` names its section. */
	index: Array<MenuLink & { kind: string }>;
	feature?: MenuLink & { image: string };
};

const row = "flex min-h-[45px] items-center md:min-h-6";
const subRow = "flex min-h-9 items-center md:min-h-6";

export function SiteMenu({ data }: { data: MenuData }) {
	const pathname = usePathname().replace(/(.)\/$/, "$1");
	const [open, setOpen] = useState(false);
	const [tab, setTab] = useState<"index" | "elsewhere">("index");
	const [active, setActive] = useState<number | null>(null);
	const [query, setQuery] = useState("");
	const input = useRef<HTMLInputElement>(null);
	const focusSearch = useRef(false);

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new path closes the sheet
	useEffect(() => setOpen(false), [pathname]);

	function change(next: boolean) {
		setOpen(next);
		if (!next) {
			setActive(null);
			setQuery("");
			setTab("index");
		}
	}

	const top = data.sections.find(
		(s) => pathname === s.href || pathname.startsWith(`${s.href}/`),
	);
	const leaf = data.index.find(
		(i) => i.href === pathname && i.href !== top?.href,
	);
	const section = active === null ? undefined : data.sections[active];
	const q = query.trim().toLowerCase();
	const hits = q
		? data.index.filter((i) => i.label.toLowerCase().includes(q)).slice(0, 14)
		: [];

	return (
		<Dialog.Root open={open} onOpenChange={change}>
			<div className="flex items-center md:gap-2u">
				<Dialog.Trigger className="caps -ml-1 flex min-w-0 items-center md:gap-[2px]">
					<IconMenu />
					<span className="sr-only md:not-sr-only md:whitespace-nowrap">
						{top ? top.label : "Menu"}
					</span>
					{leaf && (
						<span className="hidden min-w-0 max-w-[26ch] truncate xl:block">
							<Tier className="glyph ml-1u" />
							{leaf.label}
						</span>
					)}
				</Dialog.Trigger>
				<button
					type="button"
					className="caps flex items-center md:gap-[2px]"
					onClick={() => {
						focusSearch.current = true;
						setOpen(true);
					}}
				>
					<IconSearch />
					<span className="sr-only md:not-sr-only">Search</span>
				</button>
			</div>

			<SheetDialogContent
				side="left"
				aria-describedby={undefined}
				onOpenAutoFocus={(event) => {
					if (!focusSearch.current) return;
					focusSearch.current = false;
					event.preventDefault();
					input.current?.focus();
				}}
				onClick={(event) => {
					if ((event.target as HTMLElement).closest("a")) change(false);
				}}
				className={cn(
					"transition-[width] ease-out md:w-1/4",
					section?.columns && "md:w-3/4",
				)}
			>
				<Dialog.Title className="sr-only">Menu</Dialog.Title>
				<div className="flex h-header flex-none items-center px-pad">
					<Dialog.Close aria-label="Close the menu" className="-ml-1">
						<IconClose />
					</Dialog.Close>
				</div>

				{section?.columns ? (
					<>
						<button
							type="button"
							onClick={() => setActive(null)}
							className="caps -mt-2 flex flex-none items-center px-pad text-left"
						>
							<IconBack className="icon -ml-1" />
							{WORDMARK}: {section.label}
						</button>
						<div className="grid flex-1 content-start gap-x-2u gap-y-2l px-wide pb-3l pt-2l md:grid-cols-[1.44fr_1fr_1fr_1fr] md:gap-y-8">
							{section.columns.map((column) => (
								<div key={column.title}>
									<h3 className="caps mb-hl md:mb-4">{column.title}</h3>
									<ul>
										{column.links.map((link) => (
											<li key={link.href}>
												<SmartLink href={link.href} className={subRow}>
													<span className="line-clamp-1">{link.label}</span>
												</SmartLink>
											</li>
										))}
										{column.more && (
											<li>
												<TierLink href={column.more.href} className={subRow}>
													{column.more.label}
												</TierLink>
											</li>
										)}
									</ul>
								</div>
							))}
						</div>
					</>
				) : (
					<>
						<div
							role="tablist"
							className="mx-pad flex flex-none gap-1u border-b border-ink"
						>
							{(["index", "elsewhere"] as const).map((name) => (
								<button
									key={name}
									type="button"
									role="tab"
									aria-selected={tab === name}
									onClick={() => setTab(name)}
									className="tab"
								>
									{name === "index" ? WORDMARK : "Elsewhere"}
								</button>
							))}
						</div>

						<label className="caps mx-pad mt-2l flex flex-none items-center gap-[2px] px-1u">
							<IconSearch />
							<span className="sr-only">Search</span>
							<input
								ref={input}
								type="search"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder="SEARCH"
								autoComplete="off"
								className="caps min-w-0 flex-1 appearance-none bg-transparent outline-none"
							/>
						</label>

						<nav className="flex-1 px-pad pb-2l pt-2l">
							{q ? (
								<ul className="px-1u">
									{hits.map((hit) => (
										<li key={hit.href}>
											<SmartLink
												href={hit.href}
												className={cn(subRow, "justify-between gap-2u")}
											>
												<span className="line-clamp-1">{hit.label}</span>
												<span className="caps flex-none text-ink-mute">
													{hit.kind}
												</span>
											</SmartLink>
										</li>
									))}
									{hits.length === 0 && (
										<li className={cn(subRow, "text-ink-mute")}>
											No result for this search.
										</li>
									)}
								</ul>
							) : tab === "index" ? (
								<ul className="caps px-1u">
									<li>
										<Link href="/" className={row}>
											Home
										</Link>
									</li>
									{data.sections.map((item, index) => (
										<li key={item.href}>
											{item.columns ? (
												<button
													type="button"
													onClick={() => setActive(index)}
													className={cn(row, "caps w-full gap-1u text-left")}
												>
													{item.label} <span aria-hidden="true">›</span>
												</button>
											) : (
												<Link href={item.href} className={row}>
													{item.label}
												</Link>
											)}
										</li>
									))}
								</ul>
							) : (
								<ul className="px-1u">
									{data.elsewhere.map((link) => (
										<li key={link.href}>
											<TierLink href={link.href} className={subRow}>
												{link.label}
											</TierLink>
										</li>
									))}
								</ul>
							)}
						</nav>

						{data.feature && (
							<Link
								href={data.feature.href}
								className="media aspect-[2/3] w-full flex-none"
							>
								<img src={data.feature.image} alt="" loading="lazy" />
								<span className="caps vertical absolute left-pad top-4 flex max-h-[80%] items-center">
									<Tier className="glyph rotate-90" />
									<span className="line-clamp-1">{data.feature.label}</span>
								</span>
							</Link>
						)}
					</>
				)}
			</SheetDialogContent>
		</Dialog.Root>
	);
}
