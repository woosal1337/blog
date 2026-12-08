import { outboundProps } from "@/lib/analytics";
import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Arrow, Tier } from "./glyphs";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
	href: string;
	children: ReactNode;
};

/** A site link or an outside link, from the form of `href`. */
export function SmartLink({ href, children, ...props }: Props) {
	if (href.startsWith("/") || href.startsWith("#")) {
		return (
			<Link href={href} {...props}>
				{children}
			</Link>
		);
	}
	const outside = href.startsWith("http");
	return (
		<a
			href={href}
			{...(outside
				? {
						target: "_blank",
						rel: "noopener noreferrer",
						...outboundProps(href),
					}
				: {})}
			{...props}
		>
			{children}
		</a>
	);
}

/** A link with the tier mark before the label. */
export function TierLink({ children, ...props }: Props) {
	return (
		<SmartLink {...props}>
			<Tier />
			{children}
		</SmartLink>
	);
}

/** The outlined button: the label, then the long arrow. */
export function ButtonLink({ children, className, ...props }: Props) {
	return (
		<SmartLink {...props} className={className ? `btn ${className}` : "btn"}>
			{children}
			<Arrow />
		</SmartLink>
	);
}
