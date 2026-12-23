import "server-only";

import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 628;

const GROUND = "#0a0a0a";
const PUBLIC = path.join(process.cwd(), "public");
const FONTS = path.join(PUBLIC, "fonts");

/** Image bytes, or a path in public/ that starts with "/". */
type Picture = Buffer | string;

export type CardTile = {
	picture: Picture;
	/** A logo sits in the center of its tile. Every other picture fills the tile. */
	logo?: boolean;
	/** The part of the picture to keep, as a CSS object-position with two values. */
	position?: string;
};

type ShareCard = {
	/** The address above the title, for example "chele.bi/lab". */
	site: string;
	title: string;
	detail: string;
} & (
	| { art: Picture; tiles?: undefined }
	| {
			tiles: CardTile[];
			/** Width by height of each tile. Without it, the tiles are as high as the card allows. */
			ratio?: number;
			/** Show a play sign in the lower left corner. */
			play?: boolean;
			art?: undefined;
	  }
);

const load = (picture: Picture) =>
	sharp(typeof picture === "string" ? path.join(PUBLIC, picture) : picture, {
		density: 300,
	}).ensureAlpha();

// The card renderer reads PNG only.
const dataUri = (png: Buffer) =>
	`data:image/png;base64,${png.toString("base64")}`;

/** One picture from the right edge, faded behind the title. The fade is in the picture, so an empty area keeps the exact ground color. */
async function artLayer(picture: Picture, long: boolean) {
	// A long title needs more ground behind it.
	const [left, solid, dim, clear] = long
		? [300, 32, 52, 76]
		: [220, 20, 38, 64];
	const fade = `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}"><linearGradient id="f"><stop offset="${solid}%" stop-opacity="0"/><stop offset="${dim}%" stop-opacity="0.2"/><stop offset="${clear}%"/></linearGradient><rect width="100%" height="100%" fill="url(#f)"/></svg>`;
	const image = await load(picture)
		.resize(CARD_WIDTH, CARD_HEIGHT)
		.extract({ left: 0, top: 0, width: CARD_WIDTH - left, height: CARD_HEIGHT })
		.extend({ left, background: "transparent" })
		.png()
		.toBuffer();
	const faded = await sharp(image)
		.composite([{ input: Buffer.from(fade), blend: "dest-in" }])
		.png()
		.toBuffer();
	return (
		<img
			src={dataUri(faded)}
			width={CARD_WIDTH}
			height={CARD_HEIGHT}
			alt=""
			style={{ position: "absolute", top: 0, left: 0 }}
		/>
	);
}

const EDGES: Record<string, number> = {
	left: 0,
	top: 0,
	center: 50,
	right: 100,
	bottom: 100,
};

async function tilePicture(tile: CardTile, width: number, height: number) {
	if (tile.logo) {
		const size = 112;
		const logo = await load(tile.picture)
			.resize(size * 2, size * 2, { fit: "contain", background: "transparent" })
			.png()
			.toBuffer();
		return { src: dataUri(logo), width: size, height: size };
	}
	const { data, info } = await load(tile.picture)
		.resize(width, height, { fit: "outside" })
		.png()
		.toBuffer({ resolveWithObject: true });
	const [x, y] = (tile.position ?? "center center")
		.split(" ")
		.map((part) => EDGES[part] ?? Number.parseFloat(part));
	const part = await sharp(data)
		.extract({
			left: Math.round(((info.width - width) * x) / 100),
			top: Math.round(((info.height - height) * y) / 100),
			width,
			height,
		})
		.png()
		.toBuffer();
	return { src: dataUri(part), width, height };
}

/** Up to three pictures side by side, like the cards of a page. */
async function tileLayer(tiles: CardTile[], ratio?: number, play?: boolean) {
	const gap = 16;
	const full = CARD_HEIGHT - 128;
	const width =
		tiles.length === 1 && !ratio
			? 400
			: Math.floor((700 - gap * (tiles.length - 1)) / tiles.length);
	const height = ratio ? Math.round(width / ratio) : full;
	const images = await Promise.all(
		tiles.map((tile) => tilePicture(tile, width, height)),
	);
	return (
		<div
			style={{
				display: "flex",
				position: "absolute",
				right: 64,
				top: (CARD_HEIGHT - height) / 2,
			}}
		>
			{images.map((image, i) => (
				<div
					key={i}
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						overflow: "hidden",
						width,
						height,
						marginLeft: i ? gap : 0,
						borderRadius: 20,
						border: "1px solid #404040",
						backgroundColor: "#060606",
					}}
				>
					<img
						src={image.src}
						width={image.width}
						height={image.height}
						alt=""
					/>
					{play && (
						<svg
							width="64"
							height="64"
							viewBox="0 0 84 84"
							style={{
								position: "absolute",
								left: 28,
								top: height - 92,
							}}
						>
							<circle
								cx="42"
								cy="42"
								r="40"
								fill="#1c1c1c"
								stroke="#c8c8c8"
								strokeWidth="3"
							/>
							<path d="M35 28v28l22-14Z" fill="#f5f5f5" />
						</svg>
					)}
				</div>
			))}
		</div>
	);
}

/** The share card of the site: the address, the title and one line at the lower left, and pictures at the right. */
export async function shareCard(card: ShareCard) {
	const { site, title, detail, tiles } = card;
	const long = title.length > 26;
	const one = card.tiles ? card.tiles.length === 1 && !card.ratio : false;
	const size = long
		? title.length > 48
			? 42
			: 48
		: title.length > 9
			? 54
			: 72;

	const image = new ImageResponse(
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
			{card.tiles
				? await tileLayer(card.tiles, card.ratio, card.play)
				: await artLayer(card.art, long)}
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					maxWidth: tiles ? (one ? 600 : 330) : long ? 500 : 440,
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
					{site}
				</div>
				<div
					style={{
						marginTop: 16,
						fontFamily: "Geist",
						fontWeight: 600,
						fontSize: size,
						lineHeight: 1.08,
						letterSpacing: "-0.02em",
						color: "#f5f5f5",
					}}
				>
					{title.toLowerCase()}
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
					{detail.toLowerCase()}
				</div>
			</div>
		</div>,
		{
			width: CARD_WIDTH,
			height: CARD_HEIGHT,
			fonts: [
				{
					name: "Geist",
					data: fs.readFileSync(path.join(FONTS, "Geist-SemiBold.ttf")),
					weight: 600,
					style: "normal",
				},
				{
					name: "Geist Mono",
					data: fs.readFileSync(path.join(FONTS, "GeistMono-Regular.ttf")),
					weight: 400,
					style: "normal",
				},
			],
		},
	);

	// As PNG, a photo is above the 600 KB that WhatsApp accepts for a preview.
	const jpeg = await sharp(Buffer.from(await image.arrayBuffer()))
		.jpeg({ quality: 88 })
		.toBuffer();
	return new Response(new Uint8Array(jpeg), {
		headers: { "Content-Type": "image/jpeg" },
	});
}
