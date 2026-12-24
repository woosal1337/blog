import { Details } from "@/components/blocks/post-blocks";
import { PostMeta } from "@/components/blocks/post-meta";
import { EntryRow } from "@/components/ds/entry-row";
import { LoopVideo } from "@/components/ds/loop-video";
import { Tag } from "@/components/ds/tag";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/video-utils";
import { WORK_KINDS, type WorkFrontmatter } from "@/lib/works";
import { fetchMedia, workFile, workMedia } from "@/lib/works-media";
import {
	Children,
	type ReactElement,
	type ReactNode,
	cloneElement,
	isValidElement,
} from "react";

export function WorkHeader({ meta }: { meta: WorkFrontmatter }) {
	return (
		<PostMeta meta={{ ...meta, cover: undefined, kind: WORK_KINDS[meta.kind] }}>
			<Plate media={meta.cover} alt={meta.coverAlt} ratio="1200/628" priority />
		</PostMeta>
	);
}

export function WorkPart({
	parts,
	index,
}: { parts: { id: string; title: string }[]; index: number }) {
	const { id, title } = parts[index];
	return (
		<div className="mt-20 border-t border-line pt-10">
			<h2
				id={id}
				data-toc-heading="2"
				className="scroll-mt-24 font-ui text-[26px] font-semibold tracking-tight text-ink"
			>
				{title}
			</h2>
			<nav
				aria-label={`Parts, from ${title}`}
				className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-ui text-[13px]"
			>
				{parts.map((part, at) =>
					at === index ? (
						<span key={part.id} aria-current="true" className="text-ink">
							{part.title}
						</span>
					) : (
						<a
							key={part.id}
							href={`#${part.id}`}
							className="text-ink-soft underline decoration-line underline-offset-[3px] transition-colors duration-200 ease-house hover:text-ink"
						>
							{part.title}
						</a>
					),
				)}
			</nav>
		</div>
	);
}

type PlateProps = {
	media?: string;
	alt?: string;
	caption?: ReactNode;
	ground?: string;
	ratio?: string;
	fit?: "cover" | "contain";
	player?: boolean;
	priority?: boolean;
	cols?: number;
	children?: ReactNode;
};

export function Plate({
	media,
	alt = "",
	caption,
	ground = "#0a0a0a",
	ratio,
	fit = "cover",
	player = false,
	priority = false,
	cols = 1,
	children,
}: PlateProps) {
	const file = media ? workMedia(media) : null;
	const image = cn(
		ratio ? "absolute inset-0 size-full" : "h-auto w-full",
		fit === "contain" ? "object-contain" : "object-cover",
	);

	return (
		<figure className="my-8 min-w-0">
			<div
				className="relative overflow-hidden rounded-[14px] border border-line"
				style={{ background: ground, aspectRatio: ratio }}
			>
				{file?.video && !player ? (
					<LoopVideo
						src={file.video}
						poster={file.src}
						width={file.width}
						height={file.height}
						label={alt}
						className={image}
					/>
				) : file?.video ? (
					// biome-ignore lint/a11y/useMediaCaption: the MDX text next to the plate describes the video
					<video
						src={file.video}
						poster={file.src}
						width={file.width}
						height={file.height}
						aria-label={alt}
						controls
						playsInline
						preload="none"
						className={image}
					/>
				) : file ? (
					<img
						src={file.src}
						srcSet={file.srcSet}
						sizes={`(min-width: 680px) ${Math.round(632 / cols)}px, ${Math.round(100 / cols)}vw`}
						width={file.width}
						height={file.height}
						alt={alt}
						loading={priority ? "eager" : "lazy"}
						fetchPriority={priority ? "high" : undefined}
						className={image}
					/>
				) : null}
				{children}
			</div>
			{caption && (
				<figcaption className="mt-2.5 text-center font-ui text-[13px] leading-snug text-ink-soft">
					{caption}
				</figcaption>
			)}
		</figure>
	);
}

const COLUMNS = {
	2: "grid-cols-2",
	3: "grid-cols-3",
	4: "grid-cols-2 sm:grid-cols-4",
	5: "grid-cols-3 sm:grid-cols-5",
} as const;

export function Plates({
	cols,
	children,
}: { cols: keyof typeof COLUMNS; children: ReactNode }) {
	return (
		<div
			className={cn(
				"my-8 grid gap-x-3 gap-y-5 sm:gap-x-4 [&>figure]:my-0",
				COLUMNS[cols],
			)}
		>
			{Children.map(children, (child) =>
				isValidElement(child)
					? cloneElement(child as ReactElement<PlateProps>, { cols })
					: child,
			)}
		</div>
	);
}

export function Swatches({
	colors,
}: { colors: { name: string; hex: string; use?: string }[] }) {
	return (
		<ul
			className="my-8 grid grid-cols-[repeat(var(--count),minmax(0,1fr))] gap-x-2 sm:gap-x-4"
			style={{ "--count": colors.length } as React.CSSProperties}
		>
			{colors.map(({ name, hex, use }) => (
				<li key={name}>
					<div
						className="h-20 rounded-[12px] border border-line sm:h-24"
						style={{ background: hex }}
					/>
					<p className="mt-2.5 font-ui text-[14px] font-medium text-ink">
						{name}
					</p>
					<p className="mt-1 font-mono text-[11.5px] leading-[1.6] text-ink-soft">
						{hex}
					</p>
					{use && (
						<p className="mt-1 font-ui text-[13px] leading-snug text-ink-soft">
							{use}
						</p>
					)}
				</li>
			))}
		</ul>
	);
}

export function TypeSample({
	font,
	name,
	spec,
	sample,
}: {
	font: "ui" | "mono" | "serif";
	name: string;
	spec: string;
	sample: string;
}) {
	const fonts = {
		ui: "font-ui font-semibold tracking-tight",
		mono: "font-mono",
		serif: "font-serif italic",
	};
	return (
		<div className="border-t border-line py-6 last:border-b">
			<div className="flex flex-wrap justify-between gap-x-4 font-ui text-[13px] text-ink-soft">
				<span className="text-ink">{name}</span>
				<span>{spec}</span>
			</div>
			<div
				className={cn(
					"mt-3 text-[clamp(26px,5vw,44px)] leading-[1.15] text-ink",
					fonts[font],
				)}
			>
				{sample}
			</div>
		</div>
	);
}

export function ClearSpace({
	src,
	size,
	bounds: [x, y, w, h],
	space,
}: {
	src: string;
	size: number;
	bounds: [number, number, number, number];
	space: number;
}) {
	const pad = space * 1.5;
	const outer = {
		x: x - space,
		y: y - space,
		width: w + 2 * space,
		height: h + 2 * space,
	};
	const letters = [
		[x + w / 2, y - space / 2],
		[x + w / 2, y + h + space / 2],
		[x - space / 2, y + h / 2],
		[x + w + space / 2, y + h / 2],
	];
	return (
		<svg
			viewBox={`${x - pad} ${y - pad} ${w + 2 * pad} ${h + 2 * pad}`}
			className="mx-auto block max-h-[520px] w-full"
			role="img"
			aria-label="The mark with an empty zone of one x on each side"
		>
			<defs>
				<pattern
					id="free-zone"
					width="5"
					height="5"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(45)"
				>
					<path d="M0 0V5" className="stroke-line" strokeWidth="0.7" />
				</pattern>
			</defs>
			<rect {...outer} fill="url(#free-zone)" />
			<rect x={x} y={y} width={w} height={h} fill="#0a0a0a" />
			<g
				fill="none"
				className="stroke-ink-soft"
				strokeWidth="1"
				vectorEffect="non-scaling-stroke"
			>
				<rect {...outer} strokeDasharray="3 3" strokeWidth="0.5" />
				<rect x={x} y={y} width={w} height={h} strokeWidth="0.5" />
			</g>
			<image href={src} width={size} height={size} />
			{letters.map(([cx, cy]) => (
				<g key={`${cx},${cy}`}>
					<circle cx={cx} cy={cy} r="7" fill="#0a0a0a" />
					<text
						x={cx}
						y={cy}
						dy="0.35em"
						textAnchor="middle"
						fontSize="9"
						className="fill-ink font-mono"
					>
						x
					</text>
				</g>
			))}
		</svg>
	);
}

export async function Misuse({ src }: { src: string }) {
	const type = src.endsWith(".svg") ? "svg+xml" : src.split(".").pop();
	const file = (await fetchMedia(src)).toString("base64");
	const picture = `url(data:image/${type};base64,${file})`;
	const mask = "var(--misuse-mark) center / contain no-repeat";
	const cases: { rule: string; ground?: string; mark: React.CSSProperties }[] =
		[
			{ rule: "Do not stretch it", mark: { transform: "scaleX(1.4)" } },
			{
				rule: "Do not turn the flat mark",
				mark: { transform: "rotate(48deg)" },
			},
			{ rule: "Do not fade the lines", mark: { opacity: 0.16 } },
			{
				rule: "Do not add a glow",
				mark: {
					filter: "drop-shadow(0 0 5px #fff) drop-shadow(0 0 14px #fff)",
				},
			},
			{
				rule: "Do not use a gradient",
				mark: {
					mask,
					WebkitMask: mask,
					background: "linear-gradient(120deg, #ff5f6d, #ffc371 45%, #47cfff)",
				},
			},
			{
				rule: "Do not put it on a pattern",
				ground:
					"repeating-linear-gradient(35deg, #8a8a8a 0 7px, #2b2b2b 7px 15px)",
				mark: {},
			},
		];
	return (
		<ul
			className="my-8 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4"
			style={{ "--misuse-mark": picture } as React.CSSProperties}
		>
			{cases.map(({ rule, ground = "#0a0a0a", mark }) => (
				<li key={rule}>
					<div
						className="grid aspect-square place-items-center overflow-hidden rounded-[12px] border border-line"
						style={{ background: ground }}
					>
						<div className="size-[62%]" style={{ background: mask, ...mark }} />
					</div>
					<p className="mt-2.5 flex gap-2 font-ui text-[13px] leading-snug text-ink-soft">
						<span aria-hidden="true" className="text-destructive">
							×
						</span>
						{rule}
					</p>
				</li>
			))}
		</ul>
	);
}

export function Downloads({
	files,
}: { files: { file: string; label: string }[] }) {
	return (
		<div className="my-8 flex flex-col">
			{files.map(({ file, label }) => {
				const { href, bytes } = workFile(file);
				return (
					<EntryRow
						key={file}
						href={href}
						external
						title={label}
						meta={`${file.split(".").pop()} · ${formatBytes(bytes)}`}
					/>
				);
			})}
		</div>
	);
}

export function Approach({
	tools,
	prompt,
	children,
}: { tools: string[]; prompt?: string; children?: ReactNode }) {
	return (
		<>
			<ul aria-label="Tools" className="mt-5 flex flex-wrap gap-2">
				{tools.map((tool) => (
					<li key={tool}>
						<Tag>{tool}</Tag>
					</li>
				))}
			</ul>
			{children}
			{prompt && (
				<Details summary="Prompt">
					<p className="whitespace-pre-wrap break-words font-mono text-[13px] leading-[1.65] text-ink-soft">
						{prompt}
					</p>
				</Details>
			)}
		</>
	);
}
