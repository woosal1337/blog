import { books } from "@/data/books";
import { fame } from "@/data/fame";
import { getAllPosts } from "@/lib/blog";
import {
	chromeContourCloseUp,
	chromeFrame,
	chromeOrbits,
} from "@/lib/chrome-contour";
import { generateContour } from "@/lib/contour";
import { CARD_FRAMES } from "@/lib/contour-frame";
import { shareCard } from "@/lib/share-card";
import { allProjects } from "@/lib/utils";
import { getAllEpisodes } from "@/lib/videos";
import { getAllWorks } from "@/lib/works";
import { fetchWorkMedia } from "@/lib/works-media";

export const runtime = "nodejs";
export const dynamic = "force-static";

const frame = async (slug: string) => ({
	art: await chromeFrame(slug),
	window: CARD_FRAMES[slug],
});

// One card for each tab. The tiles show the newest content, so a new post or work changes the card.
const PAGES: Record<string, () => Promise<Response>> = {
	home: async () =>
		shareCard({
			site: "chele.bi",
			title: "ege (e/acc)",
			detail: "ai, research, art",
			art: await fetchWorkMedia("chrome-spheres/cover"),
		}),
	blog: async () => {
		const posts = (await getAllPosts()).slice(0, 3);
		return shareCard({
			site: "chele.bi",
			title: "blog",
			detail: "essays on ai agents",
			tiles: await Promise.all(
				posts.map(async ({ slug, title }) => ({
					picture: chromeContourCloseUp(
						slug,
						await generateContour(title, "#f5f5f5"),
					),
				})),
			),
		});
	},
	projects: async () =>
		shareCard({
			site: "chele.bi",
			title: "projects",
			detail: "agent tools and open source",
			...(await frame("projects")),
			tiles: allProjects
				.flatMap(({ logo }) => (logo ? [{ picture: logo, logo: true }] : []))
				.slice(0, 3),
		}),
	lab: async () => {
		const works = (await getAllWorks()).slice(0, 3);
		return shareCard({
			site: "chele.bi",
			title: "lab",
			detail: "art, images, designs",
			tiles: await Promise.all(
				works.map(async ({ cover }) => ({
					picture: await fetchWorkMedia(cover),
				})),
			),
		});
	},
	videos: async () =>
		shareCard({
			site: "chele.bi",
			title: "videos",
			detail: "claim tests on ai agents",
			...(await frame("videos")),
			tiles: (await getAllEpisodes())
				.slice(0, 1)
				.map(({ thumbnail }) => ({ picture: thumbnail })),
			play: true,
		}),
	shelf: async () =>
		shareCard({
			site: "chele.bi",
			title: "shelf",
			detail: "books and people",
			...(await frame("shelf")),
			tiles: books
				.flatMap(({ cover }) =>
					cover ? [{ picture: cover, position: "center top" }] : [],
				)
				.slice(0, 3),
		}),
	about: async () =>
		shareCard({
			site: "chele.bi",
			title: "about",
			detail: "ai engineer and researcher",
			...(await frame("about")),
			tiles: [
				{ picture: await fetchWorkMedia("chrome-spheres/liquid-silver") },
			],
		}),
	setup: async () =>
		shareCard({
			site: "chele.bi",
			title: "setup",
			detail: "the machines and tools i use",
			art: chromeOrbits(),
		}),
	...Object.fromEntries(
		fame.map((person) => [
			person.slug,
			async () =>
				shareCard({
					site: "chele.bi/wall",
					title: person.name,
					detail: person.role,
					...(await frame(person.slug)),
					tiles: [
						{
							picture: person.portrait,
							position: person.portraitPosition,
							...person.cardCrop,
						},
					],
				}),
		]),
	),
};

export function generateStaticParams() {
	return Object.keys(PAGES).map((slug) => ({ slug }));
}

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ slug: string }> },
) {
	const page = PAGES[(await params).slug];
	return page ? page() : new Response("Not found", { status: 404 });
}
