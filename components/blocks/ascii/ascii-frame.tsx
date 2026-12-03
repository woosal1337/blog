"use client";

import { cn } from "@/lib/utils";
import type * as React from "react";

type AsciiFrameProps = React.HTMLAttributes<HTMLDivElement> & {
	hostRef: React.RefObject<HTMLDivElement | null>;
	canvasRef: React.RefObject<HTMLCanvasElement | null>;
	label?: string;
};

export function AsciiFrame({
	hostRef,
	canvasRef,
	label,
	className,
	...props
}: AsciiFrameProps) {
	return (
		<div
			ref={hostRef}
			aria-hidden="true"
			className={cn("relative overflow-hidden", className)}
			{...props}
		>
			<canvas
				className="absolute inset-0 block h-full w-full"
				ref={canvasRef}
			/>
			{label ? (
				<span className="mono-label pointer-events-none absolute left-3 top-3 z-[1] text-ink-mute">
					{label}
				</span>
			) : null}
		</div>
	);
}
