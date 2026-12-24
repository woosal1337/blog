import { formatPostDate } from "@/lib/blog-utils";
import { shareCard } from "@/lib/share-card";
import { getAllWorks } from "@/lib/works";
import { fetchWorkMedia } from "@/lib/works-media";

export const runtime = "nodejs";
export const dynamic = "force-static";

export async function generateStaticParams() {
	return (await getAllWorks()).map(({ slug }) => ({ slug }));
}

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ slug: string }> },
) {
	const { slug } = await params;
	const work = (await getAllWorks()).find((item) => item.slug === slug);
	if (!work) return new Response("Not found", { status: 404 });
	return shareCard({
		site: "chele.bi/lab",
		title: work.title,
		detail: [work.shareNote, formatPostDate(work.date)]
			.filter(Boolean)
			.join(" · "),
		art: await fetchWorkMedia(work.cover),
	});
}
