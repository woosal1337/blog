import { BooksShelf } from "@/components/blocks/books-shelf";
import { TileRow } from "@/components/ds/tile-row";
import { fame } from "@/data/fame";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
	title: "Shelf",
	description: "Books on ege (e/acc)'s shelf.",
	socialDescription: "Books on my shelf.",
	path: "/wall",
});

export default function WallPage() {
	return (
		<>
			<BooksShelf title="Shelf" />
			<TileRow
				title="Wall of fame"
				items={fame.map((person) => ({
					href: `/wall/${person.slug}`,
					label: person.name,
					image: person.portrait,
					alt: person.portraitAlt,
					position: person.portraitPosition,
					imageClassName: "grayscale",
				}))}
			/>
		</>
	);
}
