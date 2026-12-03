import { SITE_URL, absoluteUrl } from "@/lib/seo";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
	return {
		rules: [
			{
				userAgent: "*",
			},
		],
		sitemap: absoluteUrl("/sitemap.xml"),
		host: SITE_URL,
	};
}
