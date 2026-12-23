import {
	type SetupChip,
	SetupChipRow,
} from "@/components/blocks/setup-chip-row";
import { OrbitField } from "@/components/blocks/setup-orbit";
import { BackButton } from "@/components/ds/back-button";
import { Reveal } from "@/components/ds/reveal";
import { Section, Shell } from "@/components/ds/shell";
import { createPageMetadata, pageCard } from "@/lib/seo";
import { Computer } from "lucide-react";
import Image from "next/image";

export const metadata = createPageMetadata({
	title: "Setup",
	description:
		"The setup ege (e/acc) runs day to day: the AI coding agents, skills, and knowledge tools he works with, and the self-hosted infrastructure underneath them.",
	socialDescription:
		"The setup: the agents, skills, and knowledge tools I use every day, and the infrastructure underneath.",
	path: "/setup",
	image: pageCard("setup", "Orbits around a small sun"),
});

type SetupItem = {
	name: string;
	desc?: string;
	href?: string;
	iconHref?: string;
	image?: string;
	bleed?: boolean;
	code?: string;
	pc?: boolean;
	chips?: SetupChip[];
};

function faviconFor(href: string): string | undefined {
	try {
		const host = new URL(href).hostname.replace(/^www\./, "");
		return `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
	} catch {
		return undefined;
	}
}

function TilePlaceholder() {
	return (
		<svg
			viewBox="0 0 64 64"
			className="size-full text-ink-mute"
			aria-hidden="true"
		>
			{[9, 16, 23].map((r, k) => (
				<circle
					key={r}
					cx="32"
					cy="32"
					r={r}
					fill="none"
					stroke="currentColor"
					strokeWidth="1"
					opacity={0.85 - k * 0.25}
				/>
			))}
		</svg>
	);
}

function TileFrame() {
	return (
		<div
			className="pointer-events-none absolute inset-0 rounded-[10px] border border-white/10"
			aria-hidden="true"
		/>
	);
}

function Tile({ name, href, iconHref, image, bleed, code, pc }: SetupItem) {
	const favicon = faviconFor(iconHref ?? href ?? "");
	return (
		<div className="relative grid size-12 shrink-0 place-items-center">
			{pc ? (
				<div className="relative grid size-10 place-items-center rounded-[10px] bg-white/[0.03]">
					<Computer
						className="size-4 text-ink-mute"
						strokeWidth={1.5}
						aria-hidden="true"
					/>
					<TileFrame />
				</div>
			) : code ? (
				<div className="relative grid size-10 place-items-center rounded-[10px] bg-white/[0.03]">
					<span className="font-mono text-[11px] leading-none tracking-tight text-ink-mute">
						{code}
					</span>
					<TileFrame />
				</div>
			) : image ? (
				<div className="relative size-10 overflow-hidden rounded-[10px]">
					<Image
						src={image}
						alt={name}
						fill
						sizes="40px"
						className="object-cover"
					/>
					<TileFrame />
				</div>
			) : favicon && bleed ? (
				<div className="relative size-10 overflow-hidden rounded-[10px]">
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={favicon}
						alt=""
						width={40}
						height={40}
						loading="lazy"
						className="size-full object-cover"
					/>
					<TileFrame />
				</div>
			) : favicon ? (
				<div className="relative grid size-10 place-items-center rounded-[10px] bg-white">
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={favicon}
						alt=""
						width={24}
						height={24}
						loading="lazy"
						className="size-6"
					/>
					<TileFrame />
				</div>
			) : (
				<div className="relative grid size-10 place-items-center rounded-[10px] bg-white/[0.03] p-2">
					<TilePlaceholder />
					<TileFrame />
				</div>
			)}
		</div>
	);
}

function SetupRow(item: SetupItem) {
	const { name, desc, href, chips } = item;
	const classes =
		"-mx-3 flex items-center justify-between gap-6 rounded-[10px] px-3 py-3 transition-colors duration-200 ease-house";
	if (chips && chips.length > 0) {
		return (
			<SetupChipRow name={name} desc={desc} chips={chips} className={classes}>
				<Tile {...item} />
			</SetupChipRow>
		);
	}
	const inner = (
		<>
			<div className="min-w-0 flex-1">
				<p className="font-ui text-[15px] font-medium text-ink">{name}</p>
				{desc && (
					<p className="mt-1 font-ui text-[14px] leading-snug text-ink-mute">
						{desc}
					</p>
				)}
			</div>
			<Tile {...item} />
		</>
	);
	if (!href) return <div className={classes}>{inner}</div>;
	return (
		<a
			href={href}
			target="_blank"
			rel="noopener noreferrer"
			className={`${classes} hover:bg-white/[0.02]`}
		>
			{inner}
		</a>
	);
}

function SetupGroup({
	children,
	first = false,
}: {
	children: React.ReactNode;
	first?: boolean;
}) {
	return (
		<div className={first ? undefined : "mt-10 border-t border-line pt-10"}>
			<div className="flex flex-col">{children}</div>
		</div>
	);
}

const AGENTS: SetupItem[] = [
	{
		name: "Herdr",
		desc: "The runtime the agents live in. A background server owns their terminals, so a closed lid never stops the work, and every pane reports whether its agent is working, blocked or idle.",
		href: "https://herdr.dev",
	},
	{
		name: "Zeron",
		desc: "The window I drive the agents from. It runs Claude Code, Codex, Grok, Hermes and Pi on my machines, and any device I own can pilot the same live session.",
		href: "https://zeron.sh",
	},
	{
		name: "Rex",
		desc: "The terminal I work in. A server keeps every session, tab and pane, so a restart brings back the full history, and the agents open tabs and read panes through its CLI.",
		href: "https://www.superlogical.com/rex",
		image: "/icons/rex.png",
	},
];

const SKILLS: SetupItem[] = [
	{
		name: "ponytail",
		desc: "Lazy senior dev mode, always on in Claude Code and Grok. The agent makes the smallest change that fully solves the task: reuse what exists, stdlib first, no code nobody asked for.",
		href: "https://github.com/DietrichGebert/ponytail",
		code: "/pny",
	},
	{
		name: "asd-ste100",
		desc: "My skill from episode one, always on in Claude Code, Codex and Pi. Replies follow ASD-STE100, the controlled English of aircraft manuals, and put the next action first for a reader with ADHD. A linter and four hooks check every reply.",
		href: "https://github.com/woosal1337/blog/tree/main/videos/ep01-the-cure-for-ai-slop/asd-ste100",
		code: "/ste",
	},
	{
		name: "herdr",
		desc: "Drives Herdr, the terminal multiplexer for coding agents. An agent reads neighbouring panes and starts work in them, and refuses to try from outside a Herdr session.",
		href: "https://herdr.dev",
		code: "/hrd",
	},
	{
		name: "jakubkrehel/skills",
		desc: "Interface skills by Jakub Krehel. The better-* set reviews accessibility, layout, writing, typography, color and UI polish, and the rest render every state of a component, stress test it, or explain how a site was built.",
		href: "https://github.com/jakubkrehel/skills",
		code: "/btr",
	},
	{
		name: "make-interfaces-feel-better",
		desc: "Jakub's earlier, lighter skill for the small details: border radius, optical alignment, shadows, tabular numbers, icon states.",
		href: "https://github.com/jakubkrehel/make-interfaces-feel-better",
		code: "/mif",
	},
	{
		name: "emilkowalski/skills",
		desc: "Emil Kowalski's design engineering in skill form. Build, review, prune and speed up animations, break a component with worst-case data, and make a web app feel native on a phone.",
		href: "https://github.com/emilkowalski/skills",
		code: "/eml",
	},
	{
		name: "stageshow",
		desc: "Faux product UI for marketing pages and docs. Browser windows, dashboards, phones and terminals, still or animated with a cursor.",
		href: "https://github.com/benjitaylor/skills",
		code: "/stg",
	},
	{
		name: "security-audit",
		desc: "Cloudflare's security review. Answers a quick question or runs a full audit of a codebase, API or service with a written report.",
		href: "https://github.com/cloudflare/security-audit-skill",
		code: "/sec",
	},
];

const HOMELAB: SetupItem[] = [
	{
		name: "Rika",
		desc: "Apple M5, 10 cores. Integrated GPU. 24 GB RAM.",
		pc: true,
		chips: [{ name: "Apple", href: "https://www.apple.com" }],
	},
	{
		name: "Sukuna",
		desc: "Ryzen 7 7800X3D. RTX 4070 Ti SUPER. 16 GB RAM.",
		pc: true,
		chips: [
			{ name: "AMD", href: "https://www.amd.com" },
			{ name: "NVIDIA", href: "https://www.nvidia.com" },
		],
	},
	{
		name: "Igris",
		desc: "Core i9-13900HX. RTX 4090 Laptop. 64 GB RAM.",
		pc: true,
		chips: [
			{ name: "Intel", href: "https://www.intel.com" },
			{ name: "NVIDIA", href: "https://www.nvidia.com" },
		],
	},
	{
		name: "Toji",
		desc: "Threadripper PRO 9975WX. RTX PRO 6000 Blackwell. 256 GB RAM.",
		pc: true,
		chips: [
			{ name: "AMD", href: "https://www.amd.com" },
			{ name: "NVIDIA", href: "https://www.nvidia.com" },
		],
	},
	{
		name: "Hope",
		desc: "Core i9-14900K. RTX 5090. 64 GB RAM.",
		pc: true,
		chips: [
			{ name: "Intel", href: "https://www.intel.com" },
			{ name: "NVIDIA", href: "https://www.nvidia.com" },
		],
	},
	{
		name: "Tailscale",
		desc: "The private network under all of it. Machines, agents and services meet on the tailnet, so no box needs an open port on the internet.",
		href: "https://tailscale.com",
	},
];

const KNOWLEDGE: SetupItem[] = [
	{
		name: "Obsidian",
		desc: "Local vault for personal notes and journaling. Deliberately not wired to MCP, some things are just for me.",
		href: "https://obsidian.md",
	},
];

export default function SetupPage() {
	return (
		<Section>
			<Shell width="column">
				<BackButton className="mb-8" />
				<Reveal immediate>
					<header className="mb-10">
						<h1 className="font-ui text-[clamp(26px,4vw,34px)] font-semibold leading-[1.12] tracking-tight text-ink">
							The setup
						</h1>
						<p className="mt-3 font-ui text-[15px] leading-relaxed text-ink-mute">
							The agents, skills, and knowledge tools I use every day.
						</p>
						<div className="group relative mt-6 h-[190px] overflow-hidden rounded-[14px] border border-line bg-[#060606]">
							<OrbitField />
						</div>
					</header>
				</Reveal>

				<div className="mt-12">
					<SetupGroup first>
						{AGENTS.map((row) => (
							<SetupRow key={row.name} {...row} />
						))}
					</SetupGroup>

					<SetupGroup>
						{SKILLS.map((row) => (
							<SetupRow key={row.name} {...row} />
						))}
					</SetupGroup>

					<SetupGroup>
						{HOMELAB.map((row) => (
							<SetupRow key={row.name} {...row} />
						))}
					</SetupGroup>

					<SetupGroup>
						{KNOWLEDGE.map((row) => (
							<SetupRow key={row.name} {...row} />
						))}
					</SetupGroup>
				</div>
			</Shell>
		</Section>
	);
}
