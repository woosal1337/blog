import { getAllSlugs, getPostMeta } from "@/lib/blog";
import { generateContour } from "@/lib/contour";
import { ImageResponse } from "next/og";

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
	const title = post?.title ?? slug;

	const svg = await generateContour(title, "#000000");
	const dataUri = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

	return new ImageResponse(
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: "#ffffff",
			}}
		>
			{/* eslint-disable-next-line @next/next/no-img-element */}
			<img src={dataUri} width={380} height={380} alt="" />
		</div>,
		{
			width: 1200,
			height: 628,
		},
	);
}
