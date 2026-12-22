import { EntryRow } from "@/components/ds/entry-row";
import { LoopVideo } from "@/components/ds/loop-video";
import { Tag } from "@/components/ds/tag";
import { formatPostDate } from "@/lib/blog-utils";
import { contrast, hexToRgb } from "@/lib/contrast";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/video-utils";
import { WORK_KINDS, type WorkFrontmatter, getWorkSections } from "@/lib/works";
import { workFile, workMedia } from "@/lib/works-media";
import {
	Children,
	type ReactElement,
	type ReactNode,
	cloneElement,
	isValidElement,
} from "react";

const PAPER = "#101010";

export function WorkHeader({ meta }: { meta: WorkFrontmatter }) {
	return (
		<header className="mb-10">
			<p className="flex flex-wrap items-center gap-x-2 font-ui text-[13px] text-ink-mute">
				<span>{WORK_KINDS[meta.kind]}</span>
				<span className="text-line">·</span>
				<time dateTime={meta.date}>{formatPostDate(meta.date)}</time>
			</p>
			<h1 className="mt-4 font-ui text-[clamp(26px,4vw,34px)] font-semibold leading-[1.12] tracking-tight text-ink">
				{meta.title}
			</h1>
			<p className="mt-4 max-w-[620px] font-ui text-[16px] leading-[1.65] text-ink-soft">
				{meta.summary}
			</p>
		</header>
	);
}

/** The sections of a long guide. Wide screens show the side list of the layout instead. */
export function Contents({ slug }: { slug: string }) {
	return (
		<nav aria-label="Contents" className="my-8 xl:hidden">
			<ul className="grid grid-cols-2 gap-x-4 border-t border-line">
				{getWorkSections(slug).map(({ id, text }) => (
					<li key={id} className="border-b border-line">
						<a
							href={`#${id}`}
							className="flex min-h-11 items-center font-ui text-[15px] text-ink-soft transition-colors duration-200 ease-house hover:text-ink"
						>
							{text}
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}

type PlateProps = {
	/** A key of data/works-media.json. Use children for a live drawing. */
	media?: string;
	alt?: string;
	caption?: ReactNode;
	/** Any CSS color behind the picture. */
	ground?: string;
	/** Width by height, for example "16/9". Without it, the picture sets the height. */
	ratio?: string;
	fit?: "cover" | "contain";
	/** Show the player with sound. Without it, a video is a silent loop. */
	player?: boolean;
	/** The first picture of a page loads at once. */
	priority?: boolean;
	/** Plates sets this. */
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
				className="relative overflow-hidden rounded-[12px] border border-line"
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
						sizes={`(min-width: 1280px) ${Math.round(820 / cols)}px, (min-width: 680px) ${Math.round(632 / cols)}px, ${Math.round(100 / Math.min(cols, 2))}vw`}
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
				<figcaption className="mt-2.5 font-ui text-[13px] leading-snug text-ink-soft">
					{caption}
				</figcaption>
			)}
		</figure>
	);
}

const COLUMNS = {
	2: "sm:grid-cols-2",
	3: "grid-cols-3",
	4: "grid-cols-2 sm:grid-cols-4",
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
}: { colors: { name: string; hex: string; use: string }[] }) {
	return (
		<ul
			className="my-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-[repeat(var(--count),minmax(0,1fr))] sm:gap-x-4"
			style={{ "--count": colors.length } as React.CSSProperties}
		>
			{colors.map(({ name, hex, use }) => (
				<li key={name}>
					<div
						className="h-24 rounded-[12px] border border-line"
						style={{ background: hex }}
					/>
					<p className="mt-2.5 font-ui text-[14px] font-medium text-ink">
						{name}
					</p>
					<p className="mt-1 font-mono text-[12px] leading-[1.6] text-ink-soft">
						{hex}
						<br />
						{hexToRgb(hex).join(" ")}
						<br />
						{contrast(hex, PAPER).toFixed(1)}:1 on paper
					</p>
					<p className="mt-1.5 font-ui text-[13px] leading-snug text-ink-soft">
						{use}
					</p>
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

/** The mark with its free zone. All numbers use the units of the SVG file. */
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

export function Misuse({ src }: { src: string }) {
	const mask = `url(${src}) center / contain no-repeat`;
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
		<ul className="my-8 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4">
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

/** Optional notes on how a piece was made. Write the steps as a numbered list inside it. */
export function Approach({
	tools,
	prompt,
	children,
}: { tools: string[]; prompt?: string; children?: ReactNode }) {
	return (
		<section className="mt-16 rounded-[16px] border border-line bg-[#0a0a0a] p-5 sm:p-8">
			<h2
				id="how-it-was-made"
				data-toc-heading="2"
				className="scroll-mt-24 font-ui text-[19px] font-semibold tracking-tight text-ink"
			>
				How it was made
			</h2>
			<ul aria-label="Tools" className="mt-4 flex flex-wrap gap-2">
				{tools.map((tool) => (
					<li key={tool}>
						<Tag>{tool}</Tag>
					</li>
				))}
			</ul>
			<div className="max-w-[620px]">{children}</div>
			{prompt && (
				<>
					<h3 className="mt-8 font-ui text-[14px] font-medium text-ink">
						Prompt
					</h3>
					<p className="mt-3 whitespace-pre-wrap break-words rounded-[12px] border border-line bg-paper p-4 font-mono text-[13px] leading-[1.65] text-ink-soft">
						{prompt}
					</p>
				</>
			)}
		</section>
	);
}
