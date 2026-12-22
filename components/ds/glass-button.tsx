"use client";

import { useSilverMetal } from "@/components/ds/silver-metal";
import { cn } from "@/lib/utils";
import { MetalFx, useMetalBend } from "metal-fx";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

const METAL_BASELINE = 32;

const ICON =
	"grid place-items-center rounded-[999px] text-ink-soft transition-colors duration-200 ease-house hover:text-ink";

export function GlassButtonSurface({
	size = 40,
	pill = false,
	className,
	children,
}: {
	size?: number;
	/** The child sets the width. Without it, the surface is a circle. */
	pill?: boolean;
	className?: string;
	children: React.ReactNode;
}) {
	const root = useRef<HTMLDivElement>(null);
	useMetalBend(root);

	const { resolvedTheme } = useTheme();
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	useSilverMetal(resolvedTheme === "light" ? "light" : "dark");

	const icon = (
		<span
			className={ICON}
			style={{
				width: pill ? undefined : size,
				height: size,
				paddingInline: pill ? 5 : undefined,
			}}
		>
			{children}
		</span>
	);

	if (!mounted) {
		return (
			<span
				className={cn(
					"metal-btn inline-block rounded-[999px] shadow-[inset_0_0_0_1px_rgb(var(--line))]",
					className,
				)}
			>
				{icon}
			</span>
		);
	}

	return (
		<MetalFx
			ref={root}
			preset="silver"
			variant={pill ? "button" : "circle"}
			ringCssPx={pill ? (2 * size) / METAL_BASELINE : undefined}
			theme={resolvedTheme === "light" ? "light" : "dark"}
			innerShadow
			scale={size / METAL_BASELINE}
			className={cn("metal-btn rounded-[999px]", className)}
		>
			{icon}
		</MetalFx>
	);
}
