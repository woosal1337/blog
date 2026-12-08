import { ThemeProvider } from "@/components/providers/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { OA_COLLECTOR_URL, OA_TRACKING_KEY } from "@/lib/analytics";
import {
	SITE_DESCRIPTION,
	SITE_HANDLE,
	SITE_IMAGE,
	SITE_NAME,
	SITE_URL,
} from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { Courier_Prime, Libre_Caslon_Display } from "next/font/google";
import "./globals.css";

// The web font for a device that does not have Courier New. No preload: a
// device that has Courier New does not download it.
const mono = Courier_Prime({
	subsets: ["latin", "latin-ext"],
	weight: ["400", "700"],
	style: ["normal", "italic"],
	variable: "--font-mono",
	display: "swap",
	preload: false,
});

const serif = Libre_Caslon_Display({
	subsets: ["latin"],
	weight: "400",
	variable: "--font-serif",
	display: "swap",
});

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	maximumScale: 5,
};

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	applicationName: SITE_NAME,
	title: {
		default: "ege (e/acc) — AI Engineer, Developer, and Researcher",
		template: "%s · ege (e/acc)",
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
		icon: [{ url: "/favicon.png?v=9", sizes: "96x96", type: "image/png" }],
		apple: [
			{ url: "/apple-touch-icon.png?v=8", sizes: "180x180", type: "image/png" },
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
				height: 630,
				alt: "ege (e/acc) — AI engineer, developer, and researcher",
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
			className={`${mono.variable} ${serif.variable}`}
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
				<ThemeProvider
					attribute="class"
					defaultTheme="light"
					forcedTheme="light"
					enableSystem={false}
					storageKey="chele.bi.theme"
					disableTransitionOnChange
				>
					<TooltipProvider>{children}</TooltipProvider>
				</ThemeProvider>
			</body>
		</html>
	);
}
