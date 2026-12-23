import "server-only";

import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { FrameWindow } from "./contour-frame";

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
	/** 1 shows as much of the picture as the tile allows. */
	zoom?: number;
};

type ShareCard = {
	/** The address above the title, for example "chele.bi/lab". */
	site: string;
	title: string;
	detail: string;
} & (
	| { art: Picture; window?: undefined; tiles?: undefined }
	| {
			/** A chrome frame, with the pictures in its window. */
			art: Picture;
			window: FrameWindow;
			tiles: CardTile[];
			/** Show a play sign in the lower left corner. */
			play?: boolean;
	  }
	| {
			art?: undefined;
			window?: undefined;
			play?: undefined;
			tiles: CardTile[];
	  }
);

const load = (picture: Picture) =>
	sharp(typeof picture === "string" ? path.join(PUBLIC, picture) : picture, {
		density: 300,
	}).ensureAlpha();

// The card renderer reads PNG only.
const dataUri = (png: Buffer) =>
	`data:image/png;base64,${png.toString("base64")}`;

// The art moves this far to the right, so its middle is clear of the title.
const ART_LEFT = 220;

/** One picture from the right edge, faded behind the title. The fade is in the picture, so an empty area keeps the exact ground color. */
async function artLayer(picture: Picture, long: boolean) {
	// A long title needs more ground behind it.
	const [left, solid, dim, clear] = long
		? [300, 32, 52, 76]
		: [ART_LEFT, 20, 38, 64];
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

async function tilePicture(
	tile: CardTile,
	width: number,
	height: number,
	grey: boolean,
) {
	if (tile.logo) {
		const size = 112;
		// Without the trim, the empty edge of a logo file makes the logo small.
		const logo = await load(tile.picture)
			.trim()
			.resize(size * 2, size * 2, { fit: "contain", background: "transparent" })
			.greyscale(grey)
			.png()
			.toBuffer();
		return { src: dataUri(logo), width: size, height: size };
	}
	const zoom = tile.zoom ?? 1;
	const { data, info } = await load(tile.picture)
		.resize(Math.round(width * zoom), Math.round(height * zoom), {
			fit: "outside",
		})
		.greyscale(grey)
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

/** Up to three pictures side by side, like the cards of a page. With a window, they fill the window of the chrome frame, in grey like the chrome. */
async function tileLayer(
	tiles: CardTile[],
	window?: FrameWindow,
	play?: boolean,
) {
	const one = tiles.length === 1;
	const gap = window ? 12 : 16;
	// One picture fills its window. More pictures stand in it with space around them.
	const edge = window && !one ? 16 : 0;
	const total = window?.width ?? (one ? 400 : 700);
	const full = window?.height ?? CARD_HEIGHT - 128;
	const width = Math.floor(
		(total - edge * 2 - gap * (tiles.length - 1)) / tiles.length,
	);
	const height = full - edge * 2;
	const images = await Promise.all(
		tiles.map((tile) => tilePicture(tile, width, height, Boolean(window))),
	);
	return (
		<div
			style={{
				display: "flex",
				justifyContent: "space-between",
				position: "absolute",
				top: (CARD_HEIGHT - full) / 2,
				width: total,
				padding: edge,
				...(window && {
					left: CARD_WIDTH / 2 + ART_LEFT - window.width / 2,
					borderRadius: window.radius,
					overflow: "hidden",
				}),
				...(!window && { right: 64 }),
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
						...(edge && { borderRadius: 6 }),
						...(!window && {
							borderRadius: 20,
							border: "1px solid #404040",
							backgroundColor: "#060606",
						}),
					}}
				>
					<img
						src={image.src}
						width={image.width}
						height={image.height}
						alt=""
					/>
				</div>
			))}
			{play && (
				<svg
					width="64"
					height="64"
					viewBox="0 0 84 84"
					style={{ position: "absolute", left: 56, top: height - 92 }}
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
	);
}

/** The share card of the site: the address, the title and one line at the lower left, and pictures at the right. */
export async function shareCard(card: ShareCard) {
	const { site, title, detail } = card;
	// The window of a frame has a fixed place, so its card keeps the normal layout.
	const long = !card.window && title.length > 26;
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
			{card.tiles && (await tileLayer(card.tiles, card.window, card.play))}
			{card.art && (await artLayer(card.art, long))}
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					maxWidth: card.art ? (long ? 500 : 440) : card.tiles?.[1] ? 330 : 600,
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
