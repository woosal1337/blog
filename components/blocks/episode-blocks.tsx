import { Diamond } from "@/components/ds/glyphs";
import { IconLink } from "@/components/ds/icon-link";
import { InfoList, InfoRow } from "@/components/ds/info-list";
import { formatPostDate, formatTag } from "@/lib/blog-utils";
import {
	type EpisodeKit,
	type EpisodeSource,
	type VideoEpisodeFrontmatter,
	formatBytes,
	kitFileHref,
	listKitFiles,
	watchUrl,
} from "@/lib/videos";
import Link from "next/link";

const heading = "caps mt-3l border-t border-ink pb-1l pt-1l";

/**
 * The head of an episode: the title, one line of facts, the parts as
 * lettered links, then the main button. The player is in the left column.
 */
export function EpisodeHeader({
	meta,
}: { meta: VideoEpisodeFrontmatter & { slug?: string } }) {
	const parts = [
		meta.chapters?.length ? { id: "chapters", label: "Chapters" } : null,
		meta.kit ? { id: "kit", label: "The kit" } : null,
		meta.sources?.length ? { id: "sources", label: "Sources" } : null,
	].filter((part) => part !== null);

	return (
		<header className="not-prose !max-w-none pb-1l">
			<h1 className="caps">{meta.title}</h1>
			<p className="text-ink-soft">
				<time dateTime={meta.date}>{formatPostDate(meta.date)}</time>
				{` · ${meta.runtime} · `}
				<Link href="/about" rel="author" className="link">
					ege (e/acc)
				</Link>
			</p>
			{parts.length > 0 && (
				<ul className="mt-1l pl-indent">
					{parts.map((part, index) => (
						<li key={part.id}>
							<a
								href={`#${part.id}`}
								className="flex min-h-[27px] items-center md:min-h-6"
							>
								<Diamond />
								{"ABC"[index]}·{part.label} »
							</a>
						</li>
					))}
				</ul>
			)}
			{meta.tags && meta.tags.length > 0 && (
				<p className="mt-1l border-y border-ink py-1l">
					{meta.tags.map((tag) => formatTag(tag)).join(", ")}
				</p>
			)}
			{meta.youtubeId && (
				<a
					href={watchUrl(meta.youtubeId)}
					target="_blank"
					rel="noopener noreferrer"
					className="btn-fill mt-2l max-w-[448px]"
				>
					Watch on YouTube
				</a>
			)}
		</header>
	);
}

export async function EpisodeKitList({
	slug,
	kit,
}: { slug: string; kit?: EpisodeKit }) {
	if (!kit) return null;

	const files = listKitFiles(kit.dir);
	if (!files.length) return null;

	const order = Object.keys(kit.blurbs ?? {});
	const rank = (key: string) => {
		const index = order.indexOf(key);
		return index === -1 ? Number.MAX_SAFE_INTEGER : index;
	};

	const top = files
		.filter((file) => !file.dir)
		.sort((a, b) => rank(a.path) - rank(b.path));
	const groups = new Map<string, typeof files>();
	for (const file of files.filter((f) => f.dir)) {
		groups.set(file.dir, [...(groups.get(file.dir) ?? []), file]);
	}

	const orderedGroups = Array.from(groups.entries())
		.map(
			([dir, groupFiles]) =>
				[
					dir,
					[...groupFiles].sort((a, b) => rank(a.path) - rank(b.path)),
				] as const,
		)
		.sort(([a], [b]) => rank(`${a}/`) - rank(`${b}/`));

	const row = (file: (typeof files)[number]) => (
		<InfoRow
			key={file.path}
			href={kitFileHref(slug, file.path)}
			title={file.name}
			meta={kit.blurbs?.[file.path] ?? formatBytes(file.bytes)}
		/>
	);

	return (
		<section className="not-prose !max-w-none">
			<h2 id="kit" className={heading}>
				The kit
			</h2>
			<p className="max-w-[60ch] pb-1l text-ink-soft">
				{kit.intro ??
					"Everything the episode promises in the description, in two folders: the skill you install, and the test data behind the numbers. Read it here or clone the folder."}
			</p>
			<InfoList>{top.map(row)}</InfoList>

			{orderedGroups.map(([dir, groupFiles]) => (
				<div key={dir} className="mt-2l">
					<p>{dir}/</p>
					{kit.blurbs?.[`${dir}/`] && (
						<p className="max-w-[60ch] text-ink-soft">
							{kit.blurbs[`${dir}/`]}
						</p>
					)}
					<div className="mt-1l">
						<InfoList>{groupFiles.map(row)}</InfoList>
					</div>
				</div>
			))}

			<p className="mt-2l">
				<IconLink href={kit.repoUrl}>The Kit</IconLink>
			</p>
		</section>
	);
}

export function EpisodeSources({ sources }: { sources?: EpisodeSource[] }) {
	if (!sources?.length) return null;

	return (
		<section className="not-prose !max-w-none">
			<h2 id="sources" className={heading}>
				Sources
			</h2>
			<InfoList>
				{sources.map((source) => (
					<InfoRow
						key={source.href}
						href={source.href}
						title={source.title}
						meta={source.detail}
					/>
				))}
			</InfoList>
		</section>
	);
}
