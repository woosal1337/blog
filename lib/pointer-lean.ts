// How much a round picture leans toward the pointer, and in which direction.
// The amount is 0 at the center, 1 at the edge, and 0 again at `reach` px outside the edge.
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
