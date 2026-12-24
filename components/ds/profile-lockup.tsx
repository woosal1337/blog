"use client";

import { pointerLean } from "@/lib/pointer-lean";
import { siteMedia } from "@/lib/site-media";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useEffect, useRef } from "react";

type ProfileLockupProps = {
	name: string;
	tagline: React.ReactNode;
	className?: string;
};

const PICTURE = { src: siteMedia("/pfp.png"), alt: "", width: 40, height: 40 };

const REACH = 36;

const FEEL = { stretch: 0.1, squeeze: 0.06, shift: 2.5, calm: 5, excited: 8 };

export function ProfileLockup({
	name,
	tagline,
	className,
}: ProfileLockupProps) {
	const picture = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const box = picture.current;
		const surface = box?.firstElementChild as HTMLElement | null;
		const liquid = box?.querySelector("feDisplacementMap");
		if (!box || !surface || !liquid) return;
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const react = (event?: PointerEvent) => {
			const rect = box.getBoundingClientRect();
			const lean =
				event?.pointerType === "mouse"
					? pointerLean(
							event.clientX - rect.left - rect.width / 2,
							event.clientY - rect.top - rect.height / 2,
							rect.width / 2,
							REACH,
						)
					: null;
			const { amount = 0, ux = 0, uy = 0 } = lean ?? {};
			const across = 1 - FEEL.squeeze * amount;
			const extra = 1 + FEEL.stretch * amount - across;
			const move = FEEL.shift * amount;
			surface.style.transform = lean
				? `matrix(${across + extra * ux * ux}, ${extra * ux * uy}, ${extra * ux * uy}, ${across + extra * uy * uy}, ${move * ux}, ${move * uy})`
				: "";
			liquid.setAttribute(
				"scale",
				String(FEEL.calm + (FEEL.excited - FEEL.calm) * amount),
			);
		};
		const rest = () => react();

		document.addEventListener("pointermove", react, { passive: true });
		document.addEventListener("pointerleave", rest);
		return () => {
			document.removeEventListener("pointermove", react);
			document.removeEventListener("pointerleave", rest);
		};
	}, []);

	return (
		<div className={cn("flex items-center gap-3", className)}>
			<span
				ref={picture}
				className="relative flex shrink-0 origin-bottom transition-[scale] duration-300 ease-house [clip-path:inset(-20px_-20px_0_-20px)] motion-safe:active:duration-100 motion-safe:active:[scale:1.04_0.88]"
			>
				<span className="flex transition-transform duration-300 ease-house motion-safe:[filter:url(#liquid-chrome)]">
					<Image {...PICTURE} priority className="size-10" />
					<Image
						{...PICTURE}
						priority
						className="absolute left-0 top-full size-10 -scale-y-100"
					/>
				</span>
				<svg aria-hidden="true" className="absolute size-0">
					<filter
						id="liquid-chrome"
						x="-20%"
						y="-20%"
						width="140%"
						height="160%"
						colorInterpolationFilters="sRGB"
					>
						<feTurbulence
							type="fractalNoise"
							baseFrequency="0.045"
							numOctaves="2"
							seed="7"
						/>
						<feColorMatrix type="hueRotate" values="0">
							<animate
								attributeName="values"
								from="0"
								to="360"
								dur="7s"
								repeatCount="indefinite"
							/>
						</feColorMatrix>
						<feDisplacementMap
							in="SourceGraphic"
							scale={FEEL.calm}
							xChannelSelector="R"
							yChannelSelector="G"
						/>
					</filter>
				</svg>
			</span>
			<div className="min-w-0 leading-tight">
				<h1 className="font-ui text-[16px] font-medium text-ink">{name}</h1>
				<p className="font-ui text-[16px] text-ink-mute">{tagline}</p>
			</div>
		</div>
	);
}
