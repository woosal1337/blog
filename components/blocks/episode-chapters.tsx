import { OA_EVENTS, eventProps } from "@/lib/analytics";
import {
	type EpisodeChapter,
	chapterSeconds,
	chapterUrl,
} from "@/lib/video-utils";

export function EpisodeChapters({
	chapters,
	youtubeId,
}: { chapters?: EpisodeChapter[]; youtubeId: string }) {
	if (!chapters?.length) return null;

	return (
		<section className="not-prose !max-w-none">
			<h2 id="chapters" className="caps mt-3l border-t border-ink pb-1l pt-1l">
				Chapters
			</h2>
			<ol className="pl-indent">
				{chapters.map((chapter) => {
					const label = (
						<>
							<span className="w-8u flex-none tabular-nums text-ink-soft">
								{chapter.time}
							</span>
							<span className="min-w-0">{chapter.title}</span>
						</>
					);
					const row = "flex min-h-[27px] items-center md:min-h-6";

					return (
						<li key={chapter.time}>
							{youtubeId ? (
								<a
									href={chapterUrl(youtubeId, chapterSeconds(chapter.time))}
									target="_blank"
									rel="noopener noreferrer"
									className={row}
									{...eventProps(OA_EVENTS.chapterOpen, {
										video: youtubeId,
										chapter: chapter.title,
										time: chapter.time,
									})}
								>
									{label}
								</a>
							) : (
								<span className={row}>{label}</span>
							)}
						</li>
					);
				})}
			</ol>
		</section>
	);
}
