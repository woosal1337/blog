import assert from "node:assert/strict";
import { pointerLean } from "../lib/pointer-lean";

const RADIUS = 20;
const REACH = 36;
const lean = (dx: number, dy: number) => pointerLean(dx, dy, RADIUS, REACH);

assert.equal(lean(0, 0), null, "the center has no direction");
assert.equal(lean(RADIUS + REACH, 0), null, "the reach is the limit");
assert.equal(lean(0, -200), null, "a far pointer has no effect");
assert.deepEqual(
	lean(RADIUS, 0),
	{ amount: 1, ux: 1, uy: 0 },
	"the edge is the peak",
);
assert.deepEqual(
	lean(0, -RADIUS / 2),
	{ amount: 0.5, ux: 0, uy: -1 },
	"inside, the amount grows to the edge",
);
assert.equal(
	lean(-(RADIUS + REACH / 2), 0)?.amount,
	0.5,
	"outside, the amount falls to the reach",
);

for (let angle = 0; angle < Math.PI * 2; angle += 0.1) {
	for (let distance = 0.5; distance < RADIUS + REACH; distance += 0.5) {
		const result = lean(Math.cos(angle) * distance, Math.sin(angle) * distance);
		assert.ok(result && result.amount > 0 && result.amount <= 1);
		assert.ok(Math.abs(Math.hypot(result.ux, result.uy) - 1) < 1e-9);
	}
}

console.log("pointer lean: ok");
