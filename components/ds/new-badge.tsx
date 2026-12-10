"use client";

import { useSilverMetal } from "@/components/ds/silver-metal";
import { cn, isNew } from "@/lib/utils";
import { MetalBadge } from "metal-fx";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const BADGE_SCALE = 0.85;
const BADGE_WIDTH = 45 * BADGE_SCALE;
const BADGE_HEIGHT = 25 * BADGE_SCALE;

export function MetalNewBadge({
	date,
	className,
}: { date?: string; className?: string }) {
	const { resolvedTheme } = useTheme();
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	useSilverMetal(resolvedTheme === "light" ? "light" : "dark");

	if (mounted && !isNew(date)) return null;

	return (
		<span className={cn("inline-flex align-middle", className)}>
			{mounted ? (
				<MetalBadge
					theme={resolvedTheme === "light" ? "light" : "dark"}
					scale={BADGE_SCALE}
				>
					New
				</MetalBadge>
			) : (
				<span
					className="grid place-items-center rounded-[999px] bg-white font-ui text-[10.4px] font-semibold text-black"
					style={{ width: BADGE_WIDTH, height: BADGE_HEIGHT }}
				>
					New
				</span>
			)}
		</span>
	);
}
