import { EpisodeMedia } from "@/components/blocks/episode-media";
import { getAllEpisodesWithHidden } from "@/lib/videos";

export default async function EpisodeLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	const episodes = (await getAllEpisodesWithHidden()).map((episode) => ({
		slug: episode.slug,
		youtubeId: episode.youtubeId,
		title: episode.title,
		thumbnail: episode.thumbnail,
		thumbnailAlt: episode.thumbnailAlt,
		runtime: episode.runtime,
	}));

	return (
		<div className="detail">
			<div className="detail-media bg-ink md:flex md:items-center">
				<EpisodeMedia episodes={episodes} />
			</div>
			<article className="detail-text prose min-w-0">{children}</article>
		</div>
	);
}
