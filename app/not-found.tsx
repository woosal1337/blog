import { NotFoundLine } from "@/components/blocks/not-found-line";
import { BackButton } from "@/components/ds/back-button";
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "404",
	description: "This page could not be found.",
	robots: { index: false, follow: false },
};

export default function NotFound() {
	return (
		<main className="page-enter relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center">
			{/* eslint-disable-next-line @next/next/no-img-element */}
			<img
				src="/contour-logo/contour-logo-chrome-large.webp"
				alt=""
				aria-hidden="true"
				className="pointer-events-none absolute left-1/2 top-1/2 size-[max(130vw,130svh)] max-w-none -translate-x-1/2 -translate-y-1/2 select-none opacity-[0.06]"
			/>
			<div className="relative flex flex-col items-center">
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src="/contour-logo/contour-logo-chrome.png"
					alt="404"
					className="size-[clamp(160px,40vw,240px)] select-none"
				/>
				<NotFoundLine />
				<BackButton className="mt-10" />
			</div>
		</main>
	);
}
