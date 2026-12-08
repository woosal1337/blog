"use client";

import { usePathname } from "next/navigation";

/** The cover of the open post. Each post has its cover at `/blog-cover/<slug>`. */
export function PostCover() {
	const slug = usePathname().split("/").filter(Boolean).pop();
	return (
		<div className="media aspect-square md:aspect-auto md:h-full">
			<img src={`/blog-cover/${slug}`} alt="" />
		</div>
	);
}
