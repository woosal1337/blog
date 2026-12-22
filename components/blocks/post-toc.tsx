"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { Fragment, memo, useEffect, useRef, useState } from "react";

type TocEntry = {
	id: string;
	text: string;
	level: number;
};

const majorLine = {
	normal: { width: 24 },
	active: { width: 40 },
	hover: { width: 40 },
};

const minorLine = {
	normal: { width: 12 },
	active: { width: 28 },
	hover: { width: 28 },
};

const lineTransition = { type: "spring", stiffness: 200, damping: 20 } as const;

export function PostToc() {
	const pathname = usePathname();
	const [entries, setEntries] = useState<TocEntry[]>([]);
	const [activeId, setActiveId] = useState<string | null>(null);
	const navRef = useRef<HTMLElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the re-run trigger
	useEffect(() => {
		const article = document.querySelector("article");
		if (!article) return;

		const nodes = Array.from(
			article.querySelectorAll<HTMLElement>("h2[id], h3[id]"),
		);
		const collected: TocEntry[] = nodes.map((node) => ({
			id: node.id,
			text: node.textContent?.replace(/#$/, "").trim() ?? "",
			level: Number(node.dataset.tocHeading ?? node.tagName.slice(1)),
		}));
		setEntries(collected);

		if (!nodes.length) return;

		const TOP = 140;
		const update = () => {
			let current = nodes[0].id;
			for (const node of nodes) {
				if (node.getBoundingClientRect().top <= TOP) current = node.id;
			}
			const atBottom =
				window.innerHeight + window.scrollY >=
				document.documentElement.scrollHeight - 2;
			if (atBottom) current = nodes[nodes.length - 1].id;
			setActiveId(current);
		};

		update();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update, { passive: true });
		return () => {
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, [pathname]);

	useEffect(() => {
		if (!activeId) return;
		navRef.current
			?.querySelector(`a[href="#${CSS.escape(activeId)}"]`)
			?.scrollIntoView({ block: "nearest" });
	}, [activeId]);

	if (entries.length < 2) return null;

	return (
		<nav
			ref={navRef}
			aria-label="Table of contents"
			className="no-scrollbar flex max-h-[calc(100vh-8rem)] flex-col gap-2 overflow-y-auto py-3"
		>
			{entries.map((entry, index) => (
				<Fragment key={entry.id}>
					<TocItem entry={entry} active={entry.id === activeId} />
					{index < entries.length - 1 && (
						<>
							<span aria-hidden="true" className="block h-px w-6 bg-ink/20" />
							<span aria-hidden="true" className="block h-px w-6 bg-ink/20" />
						</>
					)}
				</Fragment>
			))}
		</nav>
	);
}

const TocItem = memo(function TocItem({
	entry,
	active,
}: {
	entry: TocEntry;
	active: boolean;
}) {
	return (
		<motion.a
			href={`#${entry.id}`}
			title={entry.text}
			aria-current={active ? "true" : undefined}
			initial={false}
			animate={active ? "active" : "normal"}
			whileHover="hover"
			className={cn(
				"group relative flex h-px items-center gap-3 outline-none after:absolute after:inset-x-0 after:-inset-y-3",
				entry.level === 3 && "pl-3",
			)}
		>
			<motion.span
				aria-hidden="true"
				variants={entry.level === 3 ? minorLine : majorLine}
				transition={lineTransition}
				className={cn(
					"block h-px shrink-0 transition-colors duration-150 ease-out",
					active ? "bg-ink" : "bg-ink/20 group-hover:bg-ink",
				)}
			/>
			<span
				className={cn(
					"min-w-0 truncate font-ui text-[13px] transition-colors duration-150 ease-out group-focus-visible:text-ink group-focus-visible:underline",
					active ? "text-ink" : "text-ink-soft group-hover:text-ink",
				)}
			>
				{entry.text}
			</span>
		</motion.a>
	);
});
