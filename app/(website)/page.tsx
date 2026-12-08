import { ShapeStudy } from "@/components/blocks/shape-study";
import { Feature } from "@/components/ds/feature";
import { ButtonLink, SmartLink, TierLink } from "@/components/ds/smart-link";
import { TileRow } from "@/components/ds/tile-row";
import { WebsiteJsonLd } from "@/components/seo/json-ld";
import { fame } from "@/data/fame";
import {
	GENIUS_FEED,
	INSTAGRAM_FEED,
	type SocialFeed,
	X_FEED,
	YOUTUBE_FEED,
} from "@/data/social";
import { getAllPosts } from "@/lib/blog";
import { getGithubFeed } from "@/lib/github";
import { SITE_DESCRIPTION, createPageMetadata } from "@/lib/seo";
import { allProjects } from "@/lib/utils";
import { getAllEpisodes } from "@/lib/videos";

export const metadata = createPageMetadata({
	title: "ege (e/acc) — AI Engineer, Developer, and Researcher",
	description: SITE_DESCRIPTION,
	socialDescription:
		"AI engineer at Refik Anadol Studio building thoughtful tools across generative art, open source, and applied AI.",
	path: "/",
	absoluteTitle: true,
});

function FeedColumn({ feed }: { feed: SocialFeed }) {
	return (
		<div>
			<h3 className="px-pad pb-1l">
				<SmartLink href={feed.href}>
					{feed.label} <span className="text-ink-soft">{feed.handle}</span>
				</SmartLink>
			</h3>
			<ul className="flex flex-col gap-1l px-4u pb-2l md:px-5u">
				{feed.items.map((item) => (
					<li key={item.text}>
						<span className="line-clamp-3">{item.text}</span>
						<span className="block text-ink-soft">
							{[item.date, item.meta].filter(Boolean).join(" · ")}
						</span>
					</li>
				))}
				{feed.records?.map((record) => (
					<li key={record.name}>{record.name}</li>
				))}
				<li>
					<TierLink href={feed.href}>View all</TierLink>
				</li>
			</ul>
		</div>
	);
}

export default async function HomePage() {
	const posts = await getAllPosts();
	const episodes = await getAllEpisodes();
	const latest = episodes[0];
	const projects = allProjects.slice(0, 6);
	const feeds: SocialFeed[] = [
		X_FEED,
		await getGithubFeed(),
		{
			...YOUTUBE_FEED,
			items: episodes.slice(0, 3).map((episode) => ({
				text: episode.title,
				date: new Date(episode.date).toLocaleDateString("en-US", {
					month: "short",
					day: "numeric",
					timeZone: "UTC",
				}),
				meta: episode.runtime,
			})),
		},
		GENIUS_FEED,
	];

	return (
		<>
			<WebsiteJsonLd />

			<Feature
				media={
					<ShapeStudy study="mesh" className="aspect-[2/3] md:aspect-[16/9]" />
				}
				title="ege (e/acc). AI, research, art"
				links={[
					{ href: "/about", label: "About" },
					{ href: "/projects", label: "Projects" },
					{ href: "/blog", label: "Blog" },
				]}
			>
				<p>
					I&apos;m an AI engineer at{" "}
					<SmartLink href="https://refikanadolstudio.com/" className="link">
						Refik Anadol Studio
					</SmartLink>
					, working where code meets large scale <em>generative</em> art while
					contributing to <em>open source</em> on the side.
				</p>
				<p className="mt-1l text-ink-soft">
					@woosal1337 ·{" "}
					<SmartLink href="mailto:ege@chele.bi" className="link">
						ege[at]chele.bi
					</SmartLink>
				</p>
			</Feature>

			<TileRow
				title="Latest writing"
				action={<TierLink href="/blog">All posts</TierLink>}
				items={posts.slice(0, 4).map((post) => ({
					href: `/blog/${post.slug}`,
					label: post.title,
					image: post.cover ?? `/blog-cover/${post.slug}`,
					alt: post.coverAlt,
				}))}
			/>

			{latest && (
				<Feature
					media={
						<SmartLink
							href={`/videos/${latest.slug}`}
							className="media aspect-[16/9]"
						>
							<img
								src={latest.thumbnail}
								alt={latest.thumbnailAlt ?? latest.title}
								loading="lazy"
							/>
						</SmartLink>
					}
					title={latest.title}
					links={[
						{ href: `/videos/${latest.slug}`, label: "Watch" },
						{ href: "/videos", label: "All episodes" },
					]}
				>
					<p>{latest.summary}</p>
					<p className="mt-1l text-ink-soft">
						Episode {String(latest.episode).padStart(2, "0")} · {latest.runtime}
					</p>
				</Feature>
			)}

			<section className="md:grid md:grid-cols-[66.666vw_1fr] md:items-start">
				<div className="grid grid-cols-2">
					{projects.map((project) => (
						<SmartLink
							key={project.name}
							href={project.href}
							aria-label={project.name}
							className="media aspect-square"
						>
							{project.logo && (
								<span className="logo-box !w-[30%]">
									<img
										src={project.logo}
										alt={`${project.name} logo`}
										loading="lazy"
									/>
								</span>
							)}
						</SmartLink>
					))}
				</div>
				<div className="px-pad pb-10 pt-1l md:sticky md:top-header md:ml-auto md:w-[25vw]">
					<h2>Projects</h2>
					<ul className="mt-1l flex flex-col gap-1l pl-indent">
						{projects.map((project) => (
							<li key={project.name}>
								<TierLink href={project.href}>{project.name}</TierLink>
								<span className="line-clamp-3 text-ink-soft">
									{project.desc}
								</span>
							</li>
						))}
					</ul>
					<ButtonLink href="/projects" className="mt-6">
						All projects
					</ButtonLink>
				</div>
			</section>

			<TileRow
				title="Wall of fame"
				action={<TierLink href="/wall">Shelf</TierLink>}
				items={fame.map((person) => ({
					href: `/wall/${person.slug}`,
					label: person.name,
					image: person.portrait,
					alt: person.portraitAlt,
					position: person.portraitPosition,
					imageClassName: "grayscale",
				}))}
			/>

			<section className="pt-10">
				<h2 className="px-wide pb-6">Elsewhere</h2>
				<div className="grid md:grid-cols-4">
					{feeds.map((feed) => (
						<FeedColumn key={feed.label} feed={feed} />
					))}
				</div>
				<a
					href={INSTAGRAM_FEED.href}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`Instagram ${INSTAGRAM_FEED.handle}`}
					className="grid grid-cols-3 md:grid-cols-6"
				>
					{INSTAGRAM_FEED.gallery?.map((src) => (
						<span key={src} className="media aspect-square">
							<img src={src} alt="" loading="lazy" />
						</span>
					))}
				</a>
			</section>

			<section className="px-wide py-5u">
				<p>
					The machines, the mesh and the tools my agents and I use every day.
				</p>
				<ButtonLink href="/lab" className="mt-1l">
					Lab
				</ButtonLink>
			</section>
		</>
	);
}
