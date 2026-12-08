"use client";

import Link from "next/link";
import { useState } from "react";
import { IconClose } from "./glyphs";

/** The one-line notice above the header. It stays closed until a reload. */
export function SiteBanner({ href, text }: { href: string; text: string }) {
	const [shown, setShown] = useState(true);
	if (!shown) return null;
	return (
		<div className="px-pad">
			<div className="flex h-10 items-center justify-between gap-2u border-b border-line">
				<Link href={href} className="min-w-0 truncate">
					{text}»
				</Link>
				<button
					type="button"
					aria-label="Close the notice"
					onClick={() => setShown(false)}
					className="-mr-1 flex-none"
				>
					<IconClose />
				</button>
			</div>
		</div>
	);
}
