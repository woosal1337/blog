import { siteMedia } from "@/lib/site-media";
import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
	extend: {
		classGroups: {
			"font-size": [
				{
					text: [
						"caption",
						"label",
						"footnote",
						"body",
						"subhead",
						"eyebrow",
						"title",
						"headline",
						"display",
					],
				},
			],
		},
	},
});

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

const NEW_FOR_MS = 7 * 24 * 60 * 60 * 1000;

export function isNew(date?: string): boolean {
	return date ? Date.now() - Date.parse(date) < NEW_FOR_MS : false;
}

export const formattedDate = (date: string) =>
	new Date(date).toLocaleDateString("en-US", {
		month: "long",
		day: "numeric",
	});

export const workExperience = [
	{
		title: "AI Engineer",
		company: "Refik Anadol Studio",
		url: "https://refikanadolstudio.com/",
		type: "full-time",
		period: "2026-now",
		description:
			"Media arts and AI studio pioneering generative AI and data-driven artworks.",
		tags: ["ai", "generative", "media arts"],
		active: true,
	},
	{
		title: "Founding Engineer",
		company: "Ahlatcı Holding",
		url: "https://www.ahlatci.com.tr/",
		type: "full-time",
		period: "2025-2026",
		description: "Stealth fintech company project.",
		tags: ["react native", "expo", "python", "fintech"],
		active: false,
	},
	{
		title: "Consultant",
		company: "Anadolu Ajansı",
		url: "https://aa.com.tr/",
		type: "contract",
		period: "2025",
		description: "AI-driven system designs and integrations.",
		tags: ["ai", "system design", "consulting"],
		active: false,
	},
	{
		title: "Developer",
		company: "Etrapay (acquired)",
		url: "https://www.etrapay.com/",
		type: "full-time",
		period: "2023-2024",
		description:
			"Next-gen layer 1 blockchain for instant, zero-fee global payments.",
		tags: ["full-stack", "fintech", "payments"],
		active: false,
	},
];

export const education = [
	{
		title: "MSc, CS · Medipol University",
		url: "https://www.medipol.edu.tr/",
		description: "Hardware-backed credential custody for LLM coding agents.",
		period: "2024-now",
	},
	{
		title: "BSc, CS · Medipol University",
		url: "https://www.medipol.edu.tr/",
		description:
			"Decentralized Identifiers (DIDs) for government identity systems.",
		period: "2019-2024",
	},
];

export const fellowships = [
	{
		title: "Fellow & Alumni",
		org: "Türkiye Girişimcilik Vakfı",
		url: "https://www.girisimcilikvakfi.org/",
		period: "2022-now",
		description: "Turkiye Entrepreneurship Foundation Fellow & Alumni",
	},
	{
		title: "Incubation",
		org: "sabah.lab / sabah.hub · Baku",
		url: "https://sabahhub.com/",
		period: "2024",
		description: "The biggest startup acceleration program in Azerbaijan.",
	},
];

export const awards = [
	{
		name: "AA Media Hackathon",
		place: "Top 10",
		year: "2024",
		url: "https://www.aa.com.tr/",
		description: "One of 2 projects acquired out of 133 teams.",
	},
	{
		name: "ReFi Hackathon",
		place: "3rd place",
		year: "2022",
		url: "https://www.akbank.com/",
		description: "Akbank x Avalanche hackathon, 19 teams.",
	},
	{
		name: "AÇIKHACK Blockchain",
		place: "1st place",
		year: "2022",
		url: "https://www.aa.com.tr/tr/bilim-teknoloji/bilisim-vadisi-hackathon-yarismasina-ev-sahipligi-yapti/2589261",
		description: "Blockchain, NFT, metaverse hackathon, 41 teams.",
	},
	{
		name: "Avalanche Hacks",
		place: "2nd place",
		year: "2021",
		url: "https://www.avax.network/",
		description: "Blockchain gaming track, Istanbul.",
	},
	{
		name: "Teknofest",
		place: "Finalist",
		year: "2021",
		url: "https://www.teknofest.org/en/",
		description: "Fighting UAVs, Medipol Autonomous Vehicles.",
	},
];

export const allProjects: Array<{
	name: string;
	desc: string;
	href: string;
	logo?: string;

	logoInverts?: boolean;
	logoWide?: boolean;
	external: boolean;
	comingSoon?: boolean;
	date?: string;
}> = [
	{
		name: "Matter",
		desc: "A visual archive of wearable art, tech and special editions. Browse by brand or collection and see where I found each piece.",
		href: "https://matter.chele.bi",
		logo: "https://matter.chele.bi/mark.svg",
		external: true,
		date: "2026-12-28",
	},
	{
		name: "ade",
		desc: "One profile for the agent setup across 10 coding agents. It captures MCP servers, skills, instructions, settings and plugins, then plans each change and applies it with a backup.",
		href: "https://ade.chele.bi",
		logo: siteMedia("/ade-logo.svg"),
		external: true,
		date: "2026-10-11",
	},
	{
		name: "My Tesla",
		desc: "A self-hosted dashboard for TeslaMate. Drives, charging, battery health and routes, with a read-only connection to your car data.",
		href: "https://mytesla.chele.bi",
		logo: siteMedia("/my-tesla-logo.svg"),
		external: true,
		date: "2026-10-01",
	},
	{
		name: "Knap Templates",
		desc: "Knap templates inside Obsidian. Preview templates with JSON data and render them into plain Markdown notes, directly in your vault.",
		href: "https://github.com/woosal1337/knap-templates",
		logo: siteMedia("/knap-templates-logo.svg"),
		external: true,
		date: "2026-09-12",
	},
	{
		name: "TRDS",
		desc: "Kiriş, an independent design system for Turkish public services. Components, tokens and local form patterns, with HTML, React and Vue support.",
		href: "https://trds.chele.bi",
		logo: siteMedia("/trds-logo.svg"),
		external: true,
		date: "2026-09-08",
	},
	{
		name: "index",
		desc: "A design corpus your agent can read. A searchable catalog of libraries, systems and references, served through the site and a public API.",
		href: "https://index.chele.bi",
		logo: siteMedia("/index-mark.png"),
		external: true,
		date: "2026-09-07",
	},
	{
		name: "Lens",
		desc: "Read your Instagram data export in the browser. The page parses the files on your machine, with no upload, no account and no server.",
		href: "https://lens.chele.bi",
		logo: siteMedia("/lens-logo.png"),
		external: true,
		date: "2026-08-31",
	},
	{
		name: "mood",
		desc: "Design reference on one infinite plane. Images and video from designers, studios and galleries that pan in every direction and never reach an edge.",
		href: "https://mood.chele.bi",
		logo: siteMedia("/mood-logo.png"),
		external: true,
		date: "2026-08-19",
	},
	{
		name: "Elliptic",
		desc: "Jira for your agents. An agent-native platform where humans and agents run projects, tasks and meetings together.",
		href: "/blog/elliptic",
		logo: siteMedia("/elliptic-logo.png"),
		external: false,
		date: "2026-06-28",
	},
	{
		name: "Folio",
		desc: "Meeting recorder for macOS. Local-first transcription and diarization, no cloud.",
		href: "/blog/folio",
		logo: siteMedia("/folio-logo.png"),
		external: false,
		date: "2026-06-09",
	},
	{
		name: "Soft Club UI",
		desc: "Gen X soft club React component library. Dark glass, phosphor green and restrained Y2K cyber, shadcn-compatible.",
		href: "https://github.com/cobanov/soft-club-ui",
		logo: siteMedia("/soft-club-ui-logo.png"),
		external: true,
		date: "2026-06-08",
	},
	{
		name: "Pulsar",
		desc: "AI-powered real-time market intelligence platform for stocks and currencies.",
		href: "https://pulsar.investments",
		logo: siteMedia("/pulsar-logo.png"),
		logoInverts: true,
		external: true,
		date: "2026-03-24",
	},
	{
		name: "Clinora",
		desc: "AI-powered call center platform with voice agents.",
		href: "https://clinora.ai",
		logo: siteMedia("/clinora-logo.png"),
		logoInverts: true,
		external: true,
		date: "2026-02-26",
	},
	{
		name: "Learnity",
		desc: "AI-powered learning platform where students collaborate.",
		href: "https://learnity.ai",
		logo: siteMedia("/learnity-logo.png"),
		external: true,
		date: "2024-04-12",
	},
	{
		name: "meclis",
		desc: "A personal advisory board of AI personas. Route decisions through Paul Graham, Seth Godin and Robert Greene.",
		href: "https://github.com/woosal1337/meclis",
		logo: siteMedia("/meclis-logo.png"),
		external: true,
		date: "2026-05-08",
	},
	{
		name: "media-mcp",
		desc: "MCP server for media work. Transcription, video frames, tweets and social data for agents.",
		href: "https://github.com/woosal1337/media-mcp",
		logo: siteMedia("/media-mcp-logo.png"),
		external: true,
		date: "2026-04-10",
	},
	{
		name: "stack",
		desc: "CLI that lists every plugin, skill, MCP, agent and hook installed across Claude Code, Codex and Cursor.",
		href: "https://github.com/woosal1337/stack",
		logo: siteMedia("/stack-logo.png"),
		external: true,
		date: "2026-05-12",
	},
];
