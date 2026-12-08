import { cn } from "@/lib/utils";
import type * as React from "react";

export function Kbd({
	children,
	className,
}: { children: React.ReactNode; className?: string }) {
	return (
		<kbd className={cn("caps border border-ink px-1u font-mono", className)}>
			{children}
		</kbd>
	);
}

export function KbdGroup({
	children,
	className,
}: { children: React.ReactNode; className?: string }) {
	return (
		<span className={cn("inline-flex items-center gap-1u", className)}>
			{children}
		</span>
	);
}
