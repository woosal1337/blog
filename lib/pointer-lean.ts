export function pointerLean(
	dx: number,
	dy: number,
	radius: number,
	reach: number,
) {
	const distance = Math.hypot(dx, dy);
	if (distance === 0 || distance >= radius + reach) return null;
	const amount =
		distance < radius ? distance / radius : 1 - (distance - radius) / reach;
	return { amount, ux: dx / distance, uy: dy / distance };
}
