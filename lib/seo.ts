import type { BlogPostFrontmatter } from "@/lib/blog";
import type { VideoEpisodeFrontmatter } from "@/lib/video-utils";
import type { WorkFrontmatter } from "@/lib/works";
import type { Metadata } from "next";

export const SITE_URL = "https://www.chele.bi";
export const SITE_NAME = "ege (e/acc)";
export const SITE_SOCIAL_TITLE = "ege (e/acc) - ai, research, art";
export const SITE_HANDLE = "@woosal1337";
export const SITE_IMAGE = "/page-og/home?v=1";
export const SITE_DESCRIPTION =
	"ege (e/acc) is an AI engineer at Refik Anadol Studio, building thoughtful tools where code meets large-scale generative art — with writing on agent-native development, open source, and applied AI.";

export const PERSON_ID = `${SITE_URL}/about#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const PERSON_SAME_AS = [
	"https://x.com/woosal1337",
	"https://github.com/woosal1337",
	"https://linkedin.com/in/woosal",
	"https://www.instagram.com/woosal1337/",
];

export function absoluteUrl(pathname: string): string {
	return new URL(pathname, SITE_URL).toString();
}

export function postPreviewUrl(slug: string) {
	return absoluteUrl(`/blog-og/${slug}?v=3`);
}

/** The share card of a tab or of a person on the shelf. See app/page-og. */
export function pageCard(slug: string, alt: string) {
	return { url: absoluteUrl(`/page-og/${slug}?v=1`), alt };
}

export function labPreviewUrl(slug: string) {
	return absoluteUrl(`/lab-og/${slug}?v=1`);
}

export function videoPreviewUrl(thumbnail: string) {
	const url = new URL(thumbnail, SITE_URL);
	url.searchParams.set("v", "2");
	return url.toString();
}

type PageMetadataOptions = {
	title: string;
	socialTitle?: string;
	description: string;
	socialDescription?: string;
	path: string;
	absoluteTitle?: boolean;
	/** A share card of 1200 by 628. Without it, the page uses the card of the home page. */
	image?: { url: string; alt: string };
};

export function createPageMetadata({
	title,
	socialTitle = title,
	description,
	socialDescription = description,
	path,
	absoluteTitle = false,
	image: card,
}: PageMetadataOptions): Metadata {
	const canonical = absoluteUrl(path);
	const image = card?.url ?? absoluteUrl(SITE_IMAGE);

	return {
		title: absoluteTitle ? { absolute: title } : title,
		description,
		alternates: {
			canonical,
			types: { "application/rss+xml": absoluteUrl("/blog/rss.xml") },
		},
		openGraph: {
			title: socialTitle,
			description: socialDescription,
			url: canonical,
			type: "website",
			images: [
				{
					url: image,
					width: 1200,
					height: 628,
					alt: card?.alt ?? SITE_SOCIAL_TITLE,
				},
			],
		},
		twitter: {
			card: "summary_large_image",
			title: socialTitle,
			description: socialDescription,
			site: SITE_HANDLE,
			creator: SITE_HANDLE,
			images: [image],
		},
	};
}

export function createWorkMetadata(
	meta: WorkFrontmatter,
	slug: string,
): Metadata {
	return createPageMetadata({
		title: meta.title,
		description: meta.seoDescription ?? meta.summary,
		path: `/lab/${slug}`,
		image: { url: labPreviewUrl(slug), alt: meta.coverAlt },
	});
}

export function createEpisodeMetadata(
	meta: VideoEpisodeFrontmatter,
	slug: string,
): Metadata {
	const title = meta.seoTitle ?? meta.title;
	const description = meta.seoDescription ?? meta.summary;
	const socialDescription = meta.socialDescription ?? description;
	const canonical = absoluteUrl(`/videos/${slug}`);
	const image = videoPreviewUrl(meta.thumbnail);

	return {
		title: { absolute: title },
		description,
		keywords: meta.tags,
		authors: [{ name: SITE_NAME, url: absoluteUrl("/about") }],
		creator: SITE_NAME,
		publisher: SITE_NAME,
		category: meta.tags?.[0],
		alternates: { canonical },
		robots: meta.hidden ? { index: false, follow: false } : undefined,
		openGraph: {
			title,
			description: socialDescription,
			url: canonical,
			type: "video.other",
			images: [
				{
					url: image,
					width: 1280,
					height: 720,
					alt: meta.thumbnailAlt ?? meta.title,
				},
			],
			...(meta.youtubeId
				? {
						videos: [
							{
								url: `https://www.youtube-nocookie.com/embed/${meta.youtubeId}`,
								type: "text/html",
								width: 1280,
								height: 720,
							},
						],
					}
				: {}),
		},
		twitter: {
			card: "summary_large_image",
			title,
			description: socialDescription,
			site: SITE_HANDLE,
			creator: SITE_HANDLE,
			images: [image],
		},
	};
}

export function createPostMetadata(
	meta: BlogPostFrontmatter,
	slug: string,
): Metadata {
	const title = meta.seoTitle ?? meta.title;
	const description = meta.seoDescription ?? meta.summary;
	const socialDescription = meta.socialDescription ?? description;
	const canonical = absoluteUrl(`/blog/${slug}`);
	const image = postPreviewUrl(slug);

	return {
		title: { absolute: meta.title },
		description,
		keywords: meta.tags,
		authors: [{ name: SITE_NAME, url: absoluteUrl("/about") }],
		creator: SITE_NAME,
		publisher: SITE_NAME,
		category: meta.tags?.[0],
		alternates: {
			canonical,
			types: { "application/rss+xml": absoluteUrl("/blog/rss.xml") },
		},
		robots: meta.hidden ? { index: false, follow: false } : undefined,
		openGraph: {
			title,
			description: socialDescription,
			url: canonical,
			type: "article",
			publishedTime: meta.date,
			modifiedTime: meta.updated ?? meta.date,
			authors: [absoluteUrl("/about")],
			tags: meta.tags,
			images: [
				{
					url: image,
					width: 1200,
					height: 628,
					alt: meta.coverAlt ?? meta.title,
				},
			],
		},
		twitter: {
			card: "summary_large_image",
			title,
			description: socialDescription,
			site: SITE_HANDLE,
			creator: SITE_HANDLE,
			images: [image],
		},
	};
}
