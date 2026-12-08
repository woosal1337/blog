import { SmartLink, TierLink } from "@/components/ds/smart-link";
import { TextPage } from "@/components/ds/text-page";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
	title: "Lab",
	description:
		"The lab ege (e/acc) runs day to day: the AI coding agents, skills, and knowledge tools he works with, and the self-hosted infrastructure underneath them.",
	socialDescription:
		"The lab: the agents, skills, and knowledge tools I use every day, and the infrastructure underneath.",
	path: "/lab",
});

type LabItem = {
	name: string;
	desc?: string;
	href?: string;
	iconHref?: string;
	image?: string;
	bleed?: boolean;
	code?: string;
	pc?: boolean;
	chips?: Array<{ name: string; href: string }>;
};

const AGENTS: LabItem[] = [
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

const SKILLS: LabItem[] = [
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

const HOMELAB: LabItem[] = [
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

const KNOWLEDGE: LabItem[] = [
	{
		name: "Obsidian",
		desc: "Local vault for personal notes and journaling. Deliberately not wired to MCP, some things are just for me.",
		href: "https://obsidian.md",
	},
];

const GROUPS = [
	{ id: "agents", label: "Agents", items: AGENTS },
	{ id: "skills", label: "Skills", items: SKILLS },
	{ id: "homelab", label: "Homelab", items: HOMELAB },
	{ id: "knowledge", label: "Knowledge", items: KNOWLEDGE },
];

function LabRow({ name, desc, href, code, chips }: LabItem) {
	return (
		<li>
			<p>
				{href ? <TierLink href={href}>{name}</TierLink> : name}
				{code && <span className="text-ink-mute"> {code}</span>}
			</p>
			{desc && <p className="text-ink-soft">{desc}</p>}
			{chips && chips.length > 0 && (
				<p className="text-ink-soft">
					{chips.map((chip, index) => (
						<span key={chip.href}>
							{index > 0 && ", "}
							<SmartLink href={chip.href} className="link">
								{chip.name}
							</SmartLink>
						</span>
					))}
				</p>
			)}
		</li>
	);
}

export default function LabPage() {
	return (
		<TextPage
			side={
				<ul className="flex flex-col gap-[10px]">
					{GROUPS.map((group) => (
						<li key={group.id}>
							<TierLink href={`#${group.id}`}>{group.label}</TierLink>
						</li>
					))}
				</ul>
			}
		>
			<h1 className="caps">The lab</h1>
			<p className="max-w-[73ch] text-ink-soft">
				The agents, skills, and knowledge tools I use every day.
			</p>
			{GROUPS.map((group) => (
				<section key={group.id} className="max-w-[73ch]">
					<h2 id={group.id} className="caps pb-1l pt-3l">
						{group.label}
					</h2>
					<ul className="flex flex-col gap-1l pl-indent">
						{group.items.map((item) => (
							<LabRow key={item.name} {...item} />
						))}
					</ul>
				</section>
			))}
		</TextPage>
	);
}
