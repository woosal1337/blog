"use client";

import { OA_EVENTS, eventProps } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { formatTimecode } from "@/lib/video-utils";
import Image from "next/image";
import * as React from "react";

const PLAYER_ORIGIN = "https://www.youtube-nocookie.com";
const WARM_ORIGINS = [PLAYER_ORIGIN, "https://www.google.com"];

function PlayGlyph() {
	return (
		<svg
			width="16"
			height="16"
			viewBox="0 0 20 20"
			fill="none"
			aria-hidden="true"
		>
			<path
				d="M7.5 5.2v9.6a.6.6 0 0 0 .93.5l7.2-4.8a.6.6 0 0 0 0-1l-7.2-4.8a.6.6 0 0 0-.93.5Z"
				fill="currentColor"
			/>
		</svg>
	);
}

function warmPlayerOrigins() {
	for (const href of WARM_ORIGINS) {
		if (document.head.querySelector(`link[data-yt-warm="${href}"]`)) continue;
		const link = document.createElement("link");
		link.rel = "preconnect";
		link.href = href;
		link.crossOrigin = "";
		link.dataset.ytWarm = href;
		document.head.appendChild(link);
	}
}

type YouTubeFacadeProps = {
	videoId: string;
	title: string;
	thumbnail: string;
	thumbnailAlt?: string;
	runtime?: string;
	className?: string;
};

export function YouTubeFacade({
	videoId,
	title,
	thumbnail,
	thumbnailAlt,
	runtime,
	className,
}: YouTubeFacadeProps) {
	const [playing, setPlaying] = React.useState(false);
	const [start, setStart] = React.useState(0);

	React.useEffect(() => {
		const seconds = Number(
			new URLSearchParams(window.location.search).get("t") ?? "",
		);
		if (Number.isFinite(seconds) && seconds > 0) setStart(Math.floor(seconds));
	}, []);

	const frame = cn(
		"relative aspect-video w-full overflow-hidden bg-ink",
		className,
	);

	if (playing) {
		return (
			<div className={frame}>
				<iframe
					src={`${PLAYER_ORIGIN}/embed/${videoId}?autoplay=1&playsinline=1&rel=0${
						start ? `&start=${start}` : ""
					}`}
					title={title}
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					allowFullScreen
					className="absolute inset-0 size-full border-0"
				/>
			</div>
		);
	}

	const poster = (
		<>
			<Image
				src={thumbnail}
				alt={thumbnailAlt ?? `Thumbnail for “${title}”`}
				fill
				priority
				sizes="(max-width: 1024px) 100vw, 680px"
				className="object-cover"
			/>
			{runtime ? (
				<span className="absolute bottom-1l right-pad bg-ink px-1u tabular-nums text-paper-2">
					{runtime}
				</span>
			) : null}
		</>
	);

	if (!videoId) {
		return (
			<div className={frame}>
				{poster}
				<span className="absolute bottom-1l left-pad bg-ink px-1u text-paper-2">
					Player goes live with the video.
				</span>
			</div>
		);
	}

	return (
		<button
			type="button"
			onClick={() => setPlaying(true)}
			onPointerEnter={warmPlayerOrigins}
			onFocus={warmPlayerOrigins}
			aria-label={`Play “${title}”`}
			{...eventProps(OA_EVENTS.videoPlay, { video: videoId, title })}
			className={cn(frame, "group cursor-pointer")}
		>
			{poster}
			<span className="absolute inset-0 grid place-items-center">
				<span className="caps flex h-12 items-center gap-1u bg-paper-2 px-3u text-ink">
					<PlayGlyph />
					Play
				</span>
			</span>
			{start ? (
				<span className="absolute bottom-1l left-pad bg-ink px-1u tabular-nums text-paper-2">
					Starts at {formatTimecode(start)}
				</span>
			) : null}
		</button>
	);
}
