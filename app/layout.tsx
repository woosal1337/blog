import { ChromeCursor } from "@/components/ds/chrome-cursor";
import { LowerTitle } from "@/components/ds/lower-title";
import { SoundProvider } from "@/components/providers/sound-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { OA_COLLECTOR_URL, OA_TRACKING_KEY } from "@/lib/analytics";
import {
	SITE_DESCRIPTION,
	SITE_HANDLE,
	SITE_IMAGE,
	SITE_NAME,
	SITE_SOCIAL_TITLE,
	SITE_URL,
} from "@/lib/seo";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteMedia } from "@/lib/site-media";

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	maximumScale: 5,
};

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	applicationName: SITE_NAME,
	title: {
		default: "vusal (e/acc) — AI Engineer, Developer, and Researcher",
		template: "%s · vusal (e/acc)",
	},
	description: SITE_DESCRIPTION,
	alternates: {
		types: { "application/rss+xml": "/blog/rss.xml" },
	},
	authors: [{ name: SITE_NAME, url: "/about" }],
	creator: SITE_NAME,
	publisher: SITE_NAME,
	formatDetection: {
		email: false,
		address: false,
		telephone: false,
	},
	icons: {
		icon: [
			{
				url: `${siteMedia("/favicon.png")}?v=11`,
				sizes: "96x96",
				type: "image/png",
			},
		],
		apple: [
			{
				url: `${siteMedia("/apple-touch-icon.png")}?v=9`,
				sizes: "180x180",
				type: "image/png",
			},
		],
	},
	openGraph: {
		description: SITE_DESCRIPTION,
		siteName: SITE_NAME,
		locale: "en_US",
		type: "website",
		images: [
			{
				url: SITE_IMAGE,
				width: 1200,
				height: 628,
				alt: SITE_SOCIAL_TITLE,
			},
		],
	},
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			"max-video-preview": -1,
			"max-image-preview": "large",
			"max-snippet": -1,
		},
	},
	twitter: {
		card: "summary_large_image",
		site: SITE_HANDLE,
		creator: SITE_HANDLE,
		description: SITE_DESCRIPTION,
		images: [SITE_IMAGE],
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang="en"
			className={`dark ${GeistSans.variable} ${GeistMono.variable}`}
			suppressHydrationWarning
		>
			<head>
				<script
					async
					src={`${OA_COLLECTOR_URL}/oa.js`}
					data-key={OA_TRACKING_KEY}
					data-collector={OA_COLLECTOR_URL}
				/>
			</head>
			<body>
				<LowerTitle />
				<div
					aria-hidden="true"
					className="pointer-events-none fixed inset-0 z-[100] opacity-[0.06]"
					style={{ backgroundImage: `url(${siteMedia("/grain.png")})` }}
				/>
				<ThemeProvider
					attribute="class"
					defaultTheme="dark"
					forcedTheme="dark"
					enableSystem={false}
					storageKey="chele.bi.theme"
					disableTransitionOnChange
				>
					<TooltipProvider>{children}</TooltipProvider>
				</ThemeProvider>
				<SoundProvider />
				<ChromeCursor />
			</body>
		</html>
	);
}
