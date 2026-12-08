import { NotFoundLine } from "@/components/blocks/not-found-line";
import { ButtonLink } from "@/components/ds/smart-link";
import { Wordmark } from "@/components/ds/wordmark";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
	title: "404",
	description: "This page could not be found.",
	robots: { index: false, follow: false },
};

export default function NotFound() {
	return (
		<main className="flex min-h-[100svh] flex-col">
			<header className="flex h-header flex-none items-center justify-center">
				<Link href="/" aria-label="Home" className="hover:!text-ink">
					<Wordmark />
				</Link>
			</header>
			<div className="flex flex-1 flex-col items-start justify-center px-wide pb-header">
				<h1 className="caps">404</h1>
				<NotFoundLine />
				<ButtonLink href="/" className="mt-1l">
					Home
				</ButtonLink>
			</div>
		</main>
	);
}
