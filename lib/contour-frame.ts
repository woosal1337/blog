import { fame } from "../data/fame";
import { CONTOUR_SIZE, contourGeometry } from "./contour";

/** A window for a picture, in pixels of the share card. */
export type FrameWindow = { width: number; height: number; radius: number };

const PORTRAIT: FrameWindow = { width: 340, height: 440, radius: 28 };

/** Each share card that has a chrome frame. The name is the slug of the card and the seed of its waves. */
export const CARD_FRAMES: Record<string, FrameWindow> = {
	shelf: { width: 540, height: 276, radius: 24 },
	projects: { width: 540, height: 276, radius: 24 },
	videos: { width: 560, height: 315, radius: 24 },
	about: PORTRAIT,
	...Object.fromEntries(fame.map(({ slug }) => [slug, PORTRAIT])),
};

/** Pixels of the share card for each SVG unit. The close view of a mark has the same scale. */
const SCALE = 7.5;

const BANDS = 9;
const STEP = 8.6;
/** The narrowest part of a band, in SVG units. */
const NARROW = 3.4;
const POINTS = 1440;
/** The width of the blur of each corner, in points. Without it, the reflections fold where an edge meets its round corner. */
const BLUR = 10;

/** The distance from the center to the edge of a rounded rectangle. */
function rectRadius(w: number, h: number, r: number, angle: number) {
	const c = Math.abs(Math.cos(angle));
	const s = Math.abs(Math.sin(angle));
	const edge = Math.min(w / c, h / s);
	const x = w - r;
	const y = h - r;
	if (edge * c <= x || edge * s <= y) return edge;
	const along = x * c + y * s;
	return along + Math.sqrt(along * along - x * x - y * y + r * r);
}

function blur(values: number[]) {
	const reach = Array.from({ length: BLUR * 6 + 1 }, (_, i) => i - BLUR * 3);
	const weights = reach.map((i) => Math.exp(-(i * i) / (2 * BLUR * BLUR)));
	const total = weights.reduce((sum, weight) => sum + weight, 0);
	return values.map(
		(_, at) =>
			reach.reduce(
				(sum, i, k) => sum + values.at((at + i) % values.length)! * weights[k],
				0,
			) / total,
	);
}

/** Contour lines around a rounded window. The first line is the window. The waves of the seed grow with each line. */
export async function contourFrame(seed: string) {
	const window = CARD_FRAMES[seed];
	const { harmonics } = await contourGeometry(seed);
	const wave = (angle: number) =>
		harmonics.reduce(
			(sum, { amp, freq, phase }) => sum + amp * Math.sin(freq * angle + phase),
			0,
		);
	const angles = Array.from(
		{ length: POINTS },
		(_, i) => (i / POINTS) * Math.PI * 2,
	);
	const deepest = Math.max(...angles.map((angle) => -wave(angle)));
	const grow = Math.min(0.3, (STEP - NARROW) / deepest);
	const [w, h, r] = [window.width / 2, window.height / 2, window.radius].map(
		(size) => size / SCALE,
	);

	const paths = Array.from({ length: BANDS + 1 }, (_, i) => {
		const d = i * STEP;
		const edge = blur(
			angles.map((angle) => rectRadius(w + d, h + d, r + d, angle)),
		);
		const points = angles.map((angle, at) => {
			const radius = edge[at] + wave(angle) * grow * i;
			return [Math.cos(angle), Math.sin(angle)]
				.map((part) => (CONTOUR_SIZE / 2 + part * radius).toFixed(4))
				.join(" ");
		});
		return `<path d="M ${points.join(" L ")} Z"/>`;
	});
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CONTOUR_SIZE} ${CONTOUR_SIZE}" data-window="" fill="none" stroke="#f5f5f5">${paths.join("")}</svg>`;
}
