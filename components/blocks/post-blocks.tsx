import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type CalloutKind = "note" | "tip" | "warn" | "danger" | "lvl-up";

const CALLOUT_PRESETS: Record<CalloutKind, { label: string; alert?: boolean }> =
	{
		note: { label: "Note" },
		tip: { label: "Tip" },
		warn: { label: "Warning", alert: true },
		danger: { label: "Danger", alert: true },
		"lvl-up": { label: "Level up" },
	};

const BODY =
	"pl-indent text-ink-soft [&>:first-child]:mt-hl [&>:last-child]:mb-0";

interface CalloutProps {
	kind?: CalloutKind;
	title?: string;
	children: ReactNode;
}

/** A labeled note: the label on one line, then the text with an indent. */
export function Callout({ kind = "note", title, children }: CalloutProps) {
	const preset = CALLOUT_PRESETS[kind];
	return (
		<aside>
			<p className={cn("!mb-0", preset.alert && "text-highlight")}>
				<span className="caps">{preset.label}</span>
				{title ? ` · ${title}` : null}
			</p>
			<div className={BODY}>{children}</div>
		</aside>
	);
}

export function Note(props: Omit<CalloutProps, "kind">) {
	return <Callout kind="note" {...props} />;
}
export function Tip(props: Omit<CalloutProps, "kind">) {
	return <Callout kind="tip" {...props} />;
}
export function Warn(props: Omit<CalloutProps, "kind">) {
	return <Callout kind="warn" {...props} />;
}
export function Danger(props: Omit<CalloutProps, "kind">) {
	return <Callout kind="danger" {...props} />;
}
export function LvlUp(props: Omit<CalloutProps, "kind">) {
	return <Callout kind="lvl-up" {...props} />;
}

interface DetailsProps {
	summary: string;
	children: ReactNode;
}

/** A row that opens: a rule above and below, the mark at the right. */
export function Details({ summary, children }: DetailsProps) {
	return (
		<details className="group border-y border-ink">
			<summary className="flex cursor-pointer list-none items-center justify-between gap-2u py-1l [&::-webkit-details-marker]:hidden">
				{summary}
				<span
					aria-hidden="true"
					className="transition-transform duration-200 group-open:rotate-90"
				>
					»
				</span>
			</summary>
			<div className={cn(BODY, "pb-1l")}>{children}</div>
		</details>
	);
}
