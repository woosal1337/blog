"use client";

import { useEffect, useRef, useState } from "react";

/** A silent loop. It plays only on the screen. With reduced motion it waits for the reader. */
export function LoopVideo({
	src,
	poster,
	width,
	height,
	label,
	className,
}: {
	src: string;
	poster: string;
	width: number;
	height: number;
	label: string;
	className?: string;
}) {
	const ref = useRef<HTMLVideoElement>(null);
	const [controls, setControls] = useState(false);

	useEffect(() => {
		const video = ref.current;
		if (!video) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setControls(true);
			return;
		}
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) {
				video.pause();
				return;
			}
			video.play().catch((error: DOMException) => {
				// Low Power Mode on an iPhone blocks autoplay. A fast scroll only aborts it.
				if (error.name === "NotAllowedError") setControls(true);
			});
		});
		observer.observe(video);
		return () => observer.disconnect();
	}, []);

	return (
		<video
			ref={ref}
			src={src}
			poster={poster}
			width={width}
			height={height}
			aria-label={label}
			controls={controls}
			muted
			loop
			playsInline
			preload="none"
			className={className}
		/>
	);
}
