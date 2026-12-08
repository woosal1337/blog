import { cn } from "@/lib/utils";
import type * as React from "react";

type QuoteProps = {
	quote?: React.ReactNode;
	children?: React.ReactNode;
	author?: React.ReactNode;
	source?: React.ReactNode;
	className?: string;
};

export function Quote({
	quote,
	children,
	author,
	source,
	className,
}: QuoteProps) {
	return (
		<figure className={cn("pl-indent", className)}>
			<blockquote className="italic [&_p]:m-0 [&_p]:inline">
				“{quote ?? children}”
			</blockquote>
			{(author || source) && (
				<figcaption className="mt-hl text-ink-soft">
					— {author}
					{source ? (
						<>
							, <em>{source}</em>
						</>
					) : null}
				</figcaption>
			)}
		</figure>
	);
}
