import { fame } from "@/data/fame";
import { OA_EVENTS, eventProps } from "@/lib/analytics";
import { formatTag, getAllPosts } from "@/lib/blog";
import { allProjects } from "@/lib/utils";
import { getAllEpisodes, kitFileHref } from "@/lib/videos";
import Link from "next/link";
import { IconAsterisk, IconFeed, IconPerson } from "./glyphs";
import { SiteBanner } from "./site-banner";
import { type MenuColumn, type MenuData, SiteMenu } from "./site-menu";
import { Wordmark } from "./wordmark";

export const ELSEWHERE = [
	{ href: "https://x.com/woosal1337", label: "X" },
	{ href: "https://github.com/woosal1337", label: "GitHub" },
	{ href: "https://linkedin.com/in/woosal", label: "LinkedIn" },
	{ href: "https://www.instagram.com/woosal1337/", label: "Instagram" },
	{ href: "https://www.youtube.com/@woosal", label: "YouTube" },
];

export const CONTACT = [
	{ href: "mailto:ege@chele.bi", label: "Email" },
	{ href: "/blog/rss.xml", label: "RSS feed" },
];

function chunk<T>(items: T[], size: number): T[][] {
	const out: T[][] = [];
	for (let i = 0; i < items.length; i += size)
		out.push(items.slice(i, i + size));
	return out;
}

const pad = (n: number) => String(n).padStart(2, "0");

async function menuData(): Promise<MenuData> {
	const posts = await getAllPosts();
	const episodes = await getAllEpisodes();
	const projects = [...allProjects].sort(
		(a, b) => +new Date(b.date ?? 0) - +new Date(a.date ?? 0),
	);

	const postLinks = posts.map((p) => ({
		label: p.title,
		href: `/blog/${p.slug}`,
	}));
	const counts = new Map<string, number>();
	for (const post of posts) {
		for (const tag of post.tags ?? []) {
			counts.set(tag, (counts.get(tag) ?? 0) + 1);
		}
	}
	const tags = [...counts.entries()]
		.filter(([, count]) => count > 1)
		.sort((x, y) => y[1] - x[1])
		.slice(0, 6)
		.map(([tag]) => tag);
	const blog: MenuColumn[] = [
		{
			title: "Latest",
			links: postLinks.slice(0, 6),
			more: { label: "View all", href: "/blog" },
		},
		...tags.map((tag) => ({
			title: formatTag(tag) ?? tag,
			links: postLinks.filter((_, i) => posts[i].tags?.includes(tag)),
		})),
	];

	const projectLinks = projects.map((p) => ({ label: p.name, href: p.href }));
	const work: MenuColumn[] = [
		{ title: "Latest", links: projectLinks.slice(0, 5) },
		...chunk(projectLinks, 6).map((links, i) => ({
			title: `${pad(i * 6 + 1)}–${pad(i * 6 + links.length)}`,
			links,
			more: { label: "View all", href: "/projects" },
		})),
	];

	const episodeLinks = episodes.map((e) => ({
		label: e.title,
		href: `/videos/${e.slug}`,
	}));
	const videos: MenuColumn[] = [
		{
			title: "Episodes",
			links: episodeLinks,
			more: { label: "View all", href: "/videos" },
		},
		{
			title: "Kits",
			links: episodes
				.filter((e) => e.kit)
				.map((e) => ({
					label: `Episode ${pad(e.episode)} kit`,
					href: kitFileHref(e.slug, "README.md"),
				})),
		},
	];

	const people = fame.map((p) => ({ label: p.name, href: `/wall/${p.slug}` }));
	const shelf: MenuColumn[] = [
		{ title: "Shelf", links: [{ label: "Books", href: "/wall" }] },
		...chunk(people, 7).map((links, i) => ({
			title: i === 0 ? "Wall" : `Wall ${pad(i + 1)}`,
			links,
		})),
	];

	const latest = posts[0];
	return {
		sections: [
			{ label: "Blog", href: "/blog", columns: blog },
			{ label: "Projects", href: "/projects", columns: work },
			{ label: "Videos", href: "/videos", columns: videos },
			{ label: "Shelf", href: "/wall", columns: shelf },
			{ label: "Lab", href: "/lab" },
			{ label: "About", href: "/about" },
		],
		elsewhere: [...ELSEWHERE, ...CONTACT],
		index: [
			...postLinks.map((l) => ({ ...l, kind: "Blog" })),
			...episodeLinks.map((l) => ({ ...l, kind: "Video" })),
			...projectLinks.map((l) => ({ ...l, kind: "Project" })),
			...people.map((l) => ({ ...l, kind: "Wall" })),
			{ label: "Blog", href: "/blog", kind: "Page" },
			{ label: "Projects", href: "/projects", kind: "Page" },
			{ label: "Videos", href: "/videos", kind: "Page" },
			{ label: "Shelf", href: "/wall", kind: "Page" },
			{ label: "Lab", href: "/lab", kind: "Page" },
			{ label: "About", href: "/about", kind: "Page" },
		],
		feature: latest && {
			label: latest.title,
			href: `/blog/${latest.slug}`,
			image: latest.cover ?? `/blog-cover/${latest.slug}`,
		},
	};
}

export async function SiteHeader() {
	const data = await menuData();
	const posts = await getAllPosts();
	const episodes = await getAllEpisodes();
	const post = posts[0];
	const episode = episodes[0];
	const newest =
		episode && (!post || +new Date(episode.date) >= +new Date(post.date))
			? {
					href: `/videos/${episode.slug}`,
					text: `New episode: ${episode.title}`,
				}
			: post && { href: `/blog/${post.slug}`, text: `New post: ${post.title}` };

	return (
		<>
			{newest && <SiteBanner {...newest} />}
			<header className="site-header sticky top-0 z-[1000] grid h-header grid-cols-[1fr_auto_1fr] items-center bg-paper px-pad">
				<SiteMenu data={data} />
				<Link href="/" aria-label="Home" className="hover:!text-ink">
					<Wordmark />
				</Link>
				<nav aria-label="Shortcuts" className="-mr-1 flex justify-end gap-2u">
					<Link
						href="/wall"
						aria-label="Shelf"
						title="Shelf"
						className="hidden md:block"
					>
						<IconAsterisk />
					</Link>
					<Link href="/about" aria-label="About" title="About">
						<IconPerson />
					</Link>
					<a
						href="/blog/rss.xml"
						aria-label="RSS feed"
						title="RSS feed"
						className="hidden md:block"
						{...eventProps(OA_EVENTS.rss)}
					>
						<IconFeed />
					</a>
				</nav>
			</header>
		</>
	);
}
