import { cn } from "@/lib/utils";
import Link from "next/link";
import type * as React from "react";

export function DrawingCard({
	href,
	title,
	description,
	className,
	children,
}: {
	href: string;
	title: string;
	description: string;
	className?: string;
	children: React.ReactNode;
}) {
	return (
		<Link
			href={href}
			aria-label={`${title}. ${description}`}
			className={cn("block rounded-[16px]", className)}
		>
			<div className="group flex h-full flex-col rounded-[16px] border border-line bg-[#060606] p-1 transition-colors duration-200 ease-house hover:border-line-strong">
				<div className="relative h-[150px] overflow-hidden rounded-[12px] bg-[#060606]">
					<div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)]">
						{children}
					</div>
					<div
						className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#060606]"
						aria-hidden="true"
					/>
				</div>
				<div className="px-3.5 pb-3 pt-3.5">
					<p className="font-ui text-[15px] font-medium text-ink">{title}</p>
					<p className="mt-1 font-ui text-[14px] leading-snug text-ink-mute">
						{description}
					</p>
				</div>
			</div>
		</Link>
	);
}
