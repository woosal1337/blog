import { BackButton } from "@/components/ds/back-button";
import { Reveal } from "@/components/ds/reveal";
import { Section, Shell } from "@/components/ds/shell";
import { StoryCard } from "@/components/ds/story-card";
import { createPageMetadata, labPreviewUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { WORK_KINDS, getAllWorks } from "@/lib/works";
import { workMedia } from "@/lib/works-media";

export const metadata = createPageMetadata({
	title: "Lab",
	description:
		"Art, images, videos, designs, brand guides and research by ege (e/acc), with notes on how each piece was made.",
	path: "/lab",
	image: {
		url: labPreviewUrl("lab"),
		alt: "The newest works of the lab side by side",
	},
});

function cardDate(date: string): string {
	return new Date(date).toLocaleDateString("en-US", {
		month: "long",
		day: "numeric",
		year: "numeric",
	});
}

export default async function WorksPage() {
	const works = await getAllWorks();

	return (
		<Section>
			<Shell width="column">
				<BackButton className="mb-8" />
				<Reveal immediate className="mb-8">
					<header>
						<h1 className="font-ui text-[clamp(26px,4vw,34px)] font-semibold leading-[1.12] tracking-tight text-ink">
							Lab
						</h1>
						<p className="mt-3 max-w-[620px] font-ui text-[15px] leading-relaxed text-ink-mute">
							Art, images, designs, brand guides and research.
						</p>
					</header>
				</Reveal>
				<div className="grid gap-4 md:grid-cols-2">
					{works.map((work, index) => {
						// An odd count gets a wide first card, so the last row is always full.
						const wide = index === 0 && works.length % 2 === 1;
						const cover = workMedia(work.cover);
						return (
							<Reveal
								key={work.slug}
								immediate={index === 0}
								delay={index % 2 === 0 ? 2 : 1}
								className={cn(wide && "md:col-span-2")}
							>
								<StoryCard
									featured={wide}
									className="h-full"
									href={`/lab/${work.slug}`}
									title={work.title}
									summary={work.summary}
									label={WORK_KINDS[work.kind]}
									date={cardDate(work.date)}
									publishedAt={work.date}
									media={
										<img
											src={cover.src}
											srcSet={cover.srcSet}
											sizes={
												wide
													? "(max-width: 768px) 100vw, 632px"
													: "(max-width: 768px) 100vw, 308px"
											}
											alt={work.coverAlt}
											className="absolute inset-0 size-full object-cover [mask-image:linear-gradient(black_72%,transparent)]"
										/>
									}
								/>
							</Reveal>
						);
					})}
				</div>
			</Shell>
		</Section>
	);
}
