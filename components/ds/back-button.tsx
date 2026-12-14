import { GlassButtonSurface } from "@/components/ds/glass-button";
import { cn } from "@/lib/utils";
import Link from "next/link";

function BackIcon() {
	return (
		<svg
			width="18"
			height="18"
			viewBox="0 0 20 20"
			fill="none"
			aria-hidden="true"
		>
			<path
				d="M8 5 3.5 9.5 8 14"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M3.5 9.5H12a4.5 4.5 0 0 1 0 9h-1.5"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function BackButton({
	href = "/",
	label = "Back to home",
	className,
	reloadDocument = false,
}: {
	href?: string;
	label?: string;
	className?: string;
	reloadDocument?: boolean;
}) {
	const Anchor = reloadDocument ? "a" : Link;
	return (
		<Anchor
			href={href}
			aria-label={label}
			data-sound="back"
			className={cn("liquid-press inline-block rounded-[999px]", className)}
		>
			<GlassButtonSurface size={40}>
				<BackIcon />
			</GlassButtonSurface>
		</Anchor>
	);
}
