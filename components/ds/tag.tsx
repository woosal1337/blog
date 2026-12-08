import { cn, isNew } from "@/lib/utils";
import type * as React from "react";

/** A short boxed label inside running text. */
export function Tag({
	children,
	className,
}: { children: React.ReactNode; className?: string }) {
	return (
		<span className={cn("caps border border-ink px-1u", className)}>
			{children}
		</span>
	);
}

export function NewLabel({
	date,
	className,
}: { date?: string; className?: string }) {
	if (!isNew(date)) return null;
	return <span className={cn("caps text-highlight", className)}>New</span>;
}

export function SoonLabel({ className }: { className?: string }) {
	return <span className={cn("caps text-ink-mute", className)}>Soon</span>;
}
