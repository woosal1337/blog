import { formatPostDate, getAllSlugs, getPostMeta } from "@/lib/blog";
import { chromeContourCloseUp } from "@/lib/chrome-contour";
import { generateContour } from "@/lib/contour";
import { shareCard } from "@/lib/share-card";

export const runtime = "nodejs";
export const dynamic = "force-static";

export function generateStaticParams() {
	return getAllSlugs().map((slug) => ({ slug }));
}

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ slug: string }> },
) {
	const { slug } = await params;
	const post = await getPostMeta(slug);
	if (!post) return new Response("Not found", { status: 404 });
	return shareCard({
		site: "chele.bi/blog",
		title: post.title,
		detail: formatPostDate(post.date),
		art: await chromeContourCloseUp(
			slug,
			await generateContour(post.title, "#f5f5f5"),
		),
	});
}
