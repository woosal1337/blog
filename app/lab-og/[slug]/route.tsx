import fs from "node:fs";
import path from "node:path";
import { formatPostDate } from "@/lib/blog-utils";
import { getAllWorks } from "@/lib/works";
import { fetchWorkMedia } from "@/lib/works-media";
import { ImageResponse } from "next/og";
import sharp from "sharp";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const dynamicParams = false;

// The card of the lab page itself. Every other slug is a work.
const INDEX = "lab";
const WIDTH = 1200;
const HEIGHT = 628;
const GROUND = "#0a0a0a";
const FONTS_DIR = path.join(process.cwd(), "public", "fonts");

export async function generateStaticParams() {
	const works = await getAllWorks();
	return [INDEX, ...works.map((work) => work.slug)].map((slug) => ({ slug }));
}

/** The cover on the ground of the card, cropped to the size. The covers are WebP, and the card renderer cannot read WebP. */
async function cover(key: string, width: number, height: number) {
	const image = await sharp(await fetchWorkMedia(key))
		.resize(width, height)
		.flatten({ background: GROUND })
		.png()
		.toBuffer();
	return `data:image/png;base64,${image.toString("base64")}`;
}

/** One cover from the right edge, faded into the ground behind the title. */
async function workArt(key: string) {
	return (
		<div
			style={{
				display: "flex",
				position: "absolute",
				top: 0,
				left: 0,
				width: WIDTH,
				height: HEIGHT,
			}}
		>
			<img
				src={await cover(key, WIDTH, HEIGHT)}
				width={WIDTH}
				height={HEIGHT}
				alt=""
				style={{ position: "absolute", top: 0, left: 220 }}
			/>
			<div
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					width: WIDTH,
					height: HEIGHT,
					backgroundImage: `linear-gradient(90deg, ${GROUND} 20%, rgba(10,10,10,0.8) 38%, rgba(10,10,10,0) 64%)`,
				}}
			/>
		</div>
	);
}

/** The newest covers side by side, like the cards of the page. */
async function indexArt(keys: string[]) {
	const area = 700;
	const gap = 16;
	const width = Math.floor((area - gap * (keys.length - 1)) / keys.length);
	const height = HEIGHT - 128;
	const images = await Promise.all(
		keys.map((key) => cover(key, width, height)),
	);
	return (
		<div style={{ display: "flex", position: "absolute", right: 64, top: 64 }}>
			{images.map((src, i) => (
				<img
					key={keys[i]}
					src={src}
					width={width}
					height={height}
					alt=""
					style={{
						marginLeft: i ? gap : 0,
						borderRadius: 20,
						border: "1px solid #404040",
					}}
				/>
			))}
		</div>
	);
}

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ slug: string }> },
) {
	const { slug } = await params;
	const works = await getAllWorks();
	const work = works.find((item) => item.slug === slug);

	const card = new ImageResponse(
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
				justifyContent: "flex-end",
				padding: "64px 72px",
				backgroundColor: GROUND,
			}}
		>
			{work
				? await workArt(work.cover)
				: await indexArt(works.slice(0, 3).map((item) => item.cover))}
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					maxWidth: work ? 440 : 320,
				}}
			>
				<div
					style={{
						fontFamily: "Geist Mono",
						fontSize: 20,
						letterSpacing: "0.18em",
						color: "#a0a0a0",
					}}
				>
					{work ? "chele.bi/lab" : "chele.bi"}
				</div>
				<div
					style={{
						marginTop: 16,
						fontFamily: "Geist",
						fontWeight: 600,
						fontSize: work ? 54 : 72,
						lineHeight: 1.05,
						letterSpacing: "-0.02em",
						color: "#f5f5f5",
					}}
				>
					{(work?.title ?? "lab").toLowerCase()}
				</div>
				<div
					style={{
						marginTop: 20,
						fontFamily: "Geist Mono",
						fontSize: 19,
						lineHeight: 1.5,
						color: "#a0a0a0",
					}}
				>
					{work
						? formatPostDate(work.date).toLowerCase()
						: "art, images, designs and research"}
				</div>
			</div>
		</div>,
		{
			width: WIDTH,
			height: HEIGHT,
			fonts: [
				{
					name: "Geist",
					data: fs.readFileSync(path.join(FONTS_DIR, "Geist-SemiBold.ttf")),
					weight: 600,
					style: "normal",
				},
				{
					name: "Geist Mono",
					data: fs.readFileSync(path.join(FONTS_DIR, "GeistMono-Regular.ttf")),
					weight: 400,
					style: "normal",
				},
			],
		},
	);

	// A photo as PNG is above the 600 KB that WhatsApp accepts for a preview.
	const jpeg = await sharp(Buffer.from(await card.arrayBuffer()))
		.jpeg({ quality: 88 })
		.toBuffer();
	return new Response(new Uint8Array(jpeg), {
		headers: { "Content-Type": "image/jpeg" },
	});
}
