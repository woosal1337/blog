import { CONTOUR_SIZE, contourGeometry } from "./contour";

const CENTER = CONTOUR_SIZE / 2;
const STEPS = 4096;
const PER_RADIAN = STEPS / (2 * Math.PI);
const BAND_HEIGHT = 3.2;
const DOME_HEIGHT = 7;
type LightMap = Pick<ImageData, "width" | "height" | "data">;

// Each ring has its own center. Measure all eight from the center of the image.
function polarRing(points: { x: number; y: number }[]) {
	const radii = new Float32Array(STEPS);
	const slopes = new Float32Array(STEPS);
	let lastAngle = 0;
	let lastRadius = 0;
	for (let i = 0; i < points.length; i++) {
		const x = points[i].x - CENTER;
		const y = points[i].y - CENTER;
		const radius = Math.sqrt(x * x + y * y);
		let angle = Math.atan2(y, x) * PER_RADIAN;
		if (angle < lastAngle - STEPS / 2) angle += STEPS;
		if (i > 0) {
			for (let a = Math.ceil(lastAngle); a < angle; a++) {
				radii[(a + STEPS) % STEPS] =
					lastRadius +
					((radius - lastRadius) * (a - lastAngle)) / (angle - lastAngle);
			}
		}
		lastAngle = angle;
		lastRadius = radius;
	}
	for (let i = 0; i < STEPS; i++) {
		slopes[i] =
			((radii[(i + 1) % STEPS] - radii[(i - 1 + STEPS) % STEPS]) * PER_RADIAN) /
			2;
	}
	return { radii, slopes };
}

// The light map gives the brightness of the mirror at each angle.
export function reflect(light: LightMap, x: number, y: number, z: number) {
	const k = (2 * z) / (x * x + y * y + z * z);
	const u = 0.5 - Math.atan2(1 - k * z, k * x) / (2 * Math.PI);
	const v = 0.5 + Math.asin(Math.min(1, Math.max(-1, k * y))) / Math.PI;
	const sx = u * (light.width - 1);
	const sy = v * (light.height - 1);
	const ix = Math.min(Math.floor(sx), light.width - 2);
	const iy = Math.min(Math.floor(sy), light.height - 2);
	const tx = sx - ix;
	const ty = sy - iy;
	const offset = (iy * light.width + ix) * 4;
	const bottom = offset + light.width * 4;
	const data = light.data;
	return (
		((1 - tx) * data[offset] + tx * data[offset + 4]) * (1 - ty) +
		((1 - tx) * data[bottom] + tx * data[bottom + 4]) * ty
	);
}

function sample(
	x: number,
	y: number,
	bands: ReturnType<typeof polarRing>[],
	core: number,
	light: LightMap,
) {
	const radius = Math.sqrt(x * x + y * y);
	const a = Math.atan2(y, x) * PER_RADIAN + STEPS;
	const index = Math.floor(a);
	const i = index % STEPS;
	const j = (i + 1) % STEPS;
	const mix = a - index;
	let outer = 0;
	let inner = 0;
	let b = bands.length - 1;
	for (; b >= 0; b--) {
		const ring = bands[b].radii;
		inner = ring[i] + (ring[j] - ring[i]) * mix;
		if (radius > inner) break;
		outer = inner;
	}
	if (b === bands.length - 1) return -1;
	if (b < 0) inner = 0;
	const gap = outer - inner;
	const t = (radius - inner) / gap;
	// Each band has a round cross section. The center forms a single dome.
	let width = gap;
	let u = 2 * t - 1;
	let depth = 2 * BAND_HEIGHT;
	const out = bands[b + 1].slopes;
	const slopeOut = out[i] + (out[j] - out[i]) * mix;
	let slope: number;
	if (b < 0) {
		depth = DOME_HEIGHT;
		// Solve for the radius on the dome. The crown is round. The rim follows the inner ring.
		const delta = outer - core;
		u = t;
		for (let n = 0; n < 4; n++) {
			u -= (u * (core + delta * u * u) - radius) / (core + 3 * delta * u * u);
		}
		width = core + 3 * delta * u * u;
		slope = (slopeOut * u * u * u) / radius;
	} else {
		const inside = bands[b].slopes;
		const slopeIn = inside[i] + (inside[j] - inside[i]) * mix;
		slope = (slopeIn + (slopeOut - slopeIn) * t) / radius;
	}
	const normal = (depth * u) / radius;
	// Use the slope of the ring to turn each reflection with the curve.
	return reflect(
		light,
		(x + slope * y) * normal,
		(y - slope * x) * normal,
		width * Math.sqrt(Math.max(0, 1 - u * u)),
	);
}

// Use four points in each pixel to smooth the edges.
const SAMPLE_X = [0.125, 0.625, 0.375, 0.875];
const SAMPLE_Y = [0.375, 0.125, 0.875, 0.625];

export async function createChromeRenderer(seed: string, light: LightMap) {
	const { rings } = await contourGeometry(seed, 2048);
	const bands = rings.map(polarRing);
	const core = Math.min(...bands[0].radii);

	// Keep a small margin if a wide mark reaches the edge.
	let extent = CENTER;
	for (const { x, y } of rings[rings.length - 1]) {
		extent = Math.max(
			extent,
			Math.abs(x - CENTER) + 2,
			Math.abs(y - CENTER) + 2,
		);
	}
	return (size: number) => {
		const pixels = new Uint8ClampedArray(size * size * 4);
		const scale = (2 * extent) / size;
		for (let py = 0; py < size; py++) {
			for (let px = 0; px < size; px++) {
				let color = 0;
				let count = 0;
				for (let s = 0; s < 4; s++) {
					const x = (px + SAMPLE_X[s]) * scale - extent;
					const y = (py + SAMPLE_Y[s]) * scale - extent;
					const value = sample(x, y, bands, core, light);
					if (value < 0) continue;
					color += value * value;
					count++;
				}
				if (!count) continue;
				const p = (py * size + px) * 4;
				pixels[p] = pixels[p + 1] = pixels[p + 2] = Math.sqrt(color / count);
				pixels[p + 3] = (255 * count) / 4;
			}
		}
		return pixels;
	};
}
