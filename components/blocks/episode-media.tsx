"use client";

import { YouTubeFacade } from "@/components/blocks/youtube-facade";
import { usePathname } from "next/navigation";

export type EpisodeMediaItem = {
	slug: string;
	youtubeId: string;
	title: string;
	thumbnail: string;
	thumbnailAlt?: string;
	runtime?: string;
};

/** The player of the open episode, for the left column of the layout. */
export function EpisodeMedia({ episodes }: { episodes: EpisodeMediaItem[] }) {
	const slug = usePathname().split("/").filter(Boolean).pop();
	const episode = episodes.find((item) => item.slug === slug);
	if (!episode) return null;
	return (
		<YouTubeFacade
			videoId={episode.youtubeId}
			title={episode.title}
			thumbnail={episode.thumbnail}
			thumbnailAlt={episode.thumbnailAlt}
			runtime={episode.runtime}
		/>
	);
}
