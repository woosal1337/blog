import { BooksShelf } from "@/components/blocks/books-shelf";
import { BackButton } from "@/components/ds/back-button";
import { Reveal } from "@/components/ds/reveal";
import { Section, Shell } from "@/components/ds/shell";
import { createPageMetadata, pageCard } from "@/lib/seo";

export const metadata = createPageMetadata({
	title: "Shelf",
	description: "Books on vusal (e/acc)'s shelf.",
	socialDescription: "Books on my shelf.",
	path: "/wall",
	image: pageCard("shelf", "Books from the shelf"),
});

export default function WallPage() {
	return (
		<Section>
			<Shell width="column">
				<BackButton className="mb-8" />
				<Reveal immediate>
					<h1 className="font-ui text-[clamp(26px,4vw,34px)] font-semibold leading-[1.12] tracking-tight text-ink">
						Shelf
					</h1>
				</Reveal>
				<BooksShelf className="mt-10" />
			</Shell>
		</Section>
	);
}
