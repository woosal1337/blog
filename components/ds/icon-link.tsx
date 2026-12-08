import { cn } from "@/lib/utils";
import type * as React from "react";
import { SmartLink } from "./smart-link";

type IconLinkProps = {
	href: string;
	children: React.ReactNode;
	className?: string;
	/** Kept for the posts that set them. The link shows text only. */
	iconHref?: string;
	iconSrc?: string;
};

/** An underlined link inside running text. */
export function IconLink({ href, children, className }: IconLinkProps) {
	return (
		<SmartLink href={href} className={cn("link", className)}>
			{children}
		</SmartLink>
	);
}
