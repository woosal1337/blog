import { Feature } from "@/components/ds/feature";
import { ListHeader } from "@/components/ds/list-header";
import { SmartLink } from "@/components/ds/smart-link";
import { Tile } from "@/components/ds/tile";
import { VideoIndexJsonLd } from "@/components/seo/json-ld";
import { formatPostDate } from "@/lib/blog-utils";
import { createPageMetadata } from "@/lib/seo";
import { getAllEpisodes } from "@/lib/videos";

export const metadata = createPageMetadata({
	title: "Videos on AI Engineering, Agents, and Claim Tests",
	description:
		"Video essays and claim tests by AI engineer ege (e/acc) on AI agents, context engineering, and applied research — each episode published with the skill, linter, or data behind it.",
	socialDescription:
		"Claim tests and deep dives on AI engineering and agents, each published with the skill, linter, or data behind it.",
	path: "/videos",
});

export default async function VideosPage() {
	const episodes = await getAllEpisodes();
	const [latest, ...rest] = episodes;

	return (
		<>
			<VideoIndexJsonLd episodes={episodes} />
			<ListHeader
				title="Videos"
				intro="Claim tests and deep dives on AI engineering and agents. Every episode ships with what it was built on, so you can check the work."
			/>
			{!latest ? (
				<p className="px-wide pb-10 text-ink-soft">No episodes yet.</p>
			) : (
				<>
					<Feature
						media={
							<SmartLink
								href={`/videos/${latest.slug}`}
								className="media aspect-[16/9]"
							>
								<img
									src={latest.thumbnail}
									alt={latest.thumbnailAlt ?? latest.title}
								/>
							</SmartLink>
						}
						title={latest.title}
						links={[{ href: `/videos/${latest.slug}`, label: "Watch" }]}
					>
						<p>{latest.summary}</p>
						<p className="mt-1l text-ink-soft">
							{formatPostDate(latest.date)} · {latest.runtime}
						</p>
					</Feature>
					<div className="grid md:grid-cols-2">
						{rest.map((episode) => (
							<Tile
								key={episode.slug}
								href={`/videos/${episode.slug}`}
								name={episode.title}
								line={`${formatPostDate(episode.date)} · ${episode.runtime}`}
								note={episode.summary}
								image={episode.thumbnail}
								alt={episode.thumbnailAlt ?? episode.title}
								ratio="16 / 9"
							/>
						))}
					</div>
				</>
			)}
		</>
	);
}
