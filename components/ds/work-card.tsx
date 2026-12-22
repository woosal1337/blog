import { NewLabel } from "@/components/ds/tag";
import { cn } from "@/lib/utils";
import type { WorkMedia } from "@/lib/works-media";
import Link from "next/link";

export type WorkCardProps = {
	href: string;
	title: string;
	summary: string;
	kind: string;
	date: string;
	publishedAt: string;
	cover: WorkMedia;
	coverAlt: string;
	coverFit?: "cover" | "contain";
	wide?: boolean;
};

export function WorkCard({
	href,
	title,
	summary,
	kind,
	date,
	publishedAt,
	cover,
	coverAlt,
	coverFit = "cover",
	wide = false,
}: WorkCardProps) {
	return (
		<Link
			href={href}
			data-sound="card"
			className="group block h-full overflow-hidden rounded-[16px] border border-line bg-[#0a0a0a] transition-colors duration-200 ease-house hover:border-line-strong"
		>
			<div
				className={cn(
					"relative overflow-hidden bg-black",
					wide ? "aspect-video" : "aspect-[4/3]",
				)}
			>
				<img
					src={cover.src}
					srcSet={cover.srcSet}
					sizes={
						wide
							? "(max-width: 680px) 100vw, 632px"
							: "(max-width: 768px) 100vw, 308px"
					}
					alt={coverAlt}
					className={cn(
						"absolute inset-0 size-full",
						coverFit === "contain" ? "object-contain" : "object-cover",
					)}
				/>
			</div>
			<div className="p-5">
				<NewLabel date={publishedAt} className="mb-2" />
				<h2 className="font-ui text-[17px] font-medium text-ink">{title}</h2>
				<p className="mt-2 line-clamp-2 font-ui text-[14px] leading-snug text-ink-soft">
					{summary}
				</p>
				<p className="mt-4 font-ui text-[13px] text-ink-mute">
					{kind} · {date}
				</p>
			</div>
		</Link>
	);
}
