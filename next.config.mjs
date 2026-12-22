import createMDX from "@next/mdx";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import { rehypePrettyCodeOptions } from "./lib/mdx-options.mjs";

// STATIC_EXPORT=1 builds the static site for Cloudflare. Without it, the
// build stays a Node server for Coolify on igris.
const staticExport = process.env.STATIC_EXPORT === "1";

if (staticExport && !process.env.WORKS_MEDIA_URL) {
	throw new Error(
		"WORKS_MEDIA_URL is not set. The public site needs the public address of the works media.",
	);
}

const nextConfig = {
	...(staticExport && { output: "export", trailingSlash: false }),
	distDir: process.env.NEXT_DIST_DIR || ".next",
	pageExtensions: ["mdx", "ts", "tsx"],
	reactStrictMode: false,
	async redirects() {
		return [
			{ source: "/setup", destination: "/lab", permanent: true },
			{ source: "/gallery", destination: "/wall", permanent: true },
			{ source: "/gallery/:path*", destination: "/wall", permanent: true },
			{
				source: "/blog/companyos",
				destination: "/blog/elliptic",
				permanent: true,
			},
			...Object.entries({
				"ste-writing-skill": "ste-writing/SKILL",
				"ste-lint.py": "ste-writing/ste-lint.py",
				"ste-recurring-errors": "ste-writing/ste-recurring-errors",
				"experiment-results": "experiment/results-cross-model",
				"experiment-results-openai": "experiment/results-openai",
				"before-after-samples": "experiment/before-after-samples",
				"run-openai.py": "experiment/run-openai.py",
			}).map(([from, to]) => ({
				source: `/videos/the-cure-for-ai-slop/kit/${from}`,
				destination: `/videos/the-cure-for-ai-slop/kit/${to}`,
				permanent: true,
			})),
		];
	},
	// Without a public address, the works media comes from the local R2 server. See tools/works/README.md.
	async rewrites() {
		if (process.env.WORKS_MEDIA_URL) return [];
		return [
			{
				source: "/works-media/:path*",
				destination: "http://127.0.0.1:3061/:path*",
			},
		];
	},
	logging: {
		fetches: {
			fullUrl: true,
		},
	},
	experimental: {
		mdxRs: false,
	},
	images: {
		unoptimized: staticExport,
		minimumCacheTTL: 60 * 60 * 24 * 30,
	},
};

const withMDX = createMDX({
	options: {
		remarkPlugins: [remarkGfm],
		rehypePlugins: [[rehypePrettyCode, rehypePrettyCodeOptions]],
	},
});

export default withMDX(nextConfig);
