import { DrawingCard } from "@/components/ds/drawing-card";
import { CONTOUR_SIZE, contourGeometry } from "@/lib/contour";
import type * as React from "react";

const SEED = "Ege";
const TURN = Math.PI / 2;
const [CX, CY] = [340, 110];
const [WIDE, DEEP] = [2.75, 0.5];
const LIFT = 12.4;
const RISE = 1;
const CAMPS = [4, 2];

type Point = { x: number; y: number };

const place = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function project({ x, y }: Point, height: number): Point {
	const [a, b] = [x - CONTOUR_SIZE / 2, y - CONTOUR_SIZE / 2];
	return {
		x: CX + (a * Math.cos(TURN) - b * Math.sin(TURN)) * WIDE,
		y: CY + (a * Math.sin(TURN) + b * Math.cos(TURN)) * DEEP - height * LIFT,
	};
}

function trailIndex(ring: number, points: number) {
	const angle = Math.PI / 2 + 0.3 * Math.sin(ring * 0.9) + ring * 0.05 - TURN;
	const turns = angle / (Math.PI * 2);
	return Math.round((turns - Math.floor(turns)) * (points - 1));
}

export async function LabHill({ className }: { className?: string }) {
	const { rings } = await contourGeometry(SEED);
	const top = rings.length - 1;
	const layers = rings.map((ring, c) => {
		const points = ring.map((point) => project(point, top - c));
		return { points, trail: points[trailIndex(c, points.length)] };
	});
	const summit = project(
		{ x: CONTOUR_SIZE / 2, y: CONTOUR_SIZE / 2 },
		top + 0.1,
	);

	return (
		<DrawingCard
			href="/lab"
			title="Lab"
			description="Art, images, designs and brand guides, and how I made each one."
			className={className}
		>
			<svg
				viewBox="0 0 680 150"
				preserveAspectRatio="xMidYMid slice"
				className="absolute inset-0 h-full w-full text-ink-mute transition-colors duration-400 ease-house group-hover:text-ink-soft"
				aria-hidden="true"
			>
				{layers
					.map(({ points, trail }, c) => (
						<g
							key={c}
							className="transition-transform duration-400 ease-house group-hover:translate-y-[var(--rise)] motion-reduce:transition-none"
							style={
								{
									"--rise": `${-(top - c) * RISE}px`,
									transitionDelay: `${c * 30}ms`,
								} as React.CSSProperties
							}
						>
							<path
								d={`M${points.map(place).join("L")}Z`}
								fill="#060606"
								stroke="currentColor"
								strokeWidth="1.1"
								strokeOpacity={0.95 - c * 0.08}
							/>
							{c < top - 1 && (
								<path
									d={`M${place(layers[c + 1].trail)}L${place(trail)}`}
									stroke="currentColor"
									strokeWidth="1"
									strokeLinecap="round"
									strokeDasharray="1 6"
									opacity="0.5"
								/>
							)}
							{CAMPS.includes(c) && (
								<circle
									cx={trail.x}
									cy={trail.y}
									r="2.6"
									fill="currentColor"
									opacity={1 - c * 0.07}
								/>
							)}
							{c === 0 && (
								<>
									<path
										d={`M${place(trail)}L${place(summit)}`}
										stroke="currentColor"
										strokeWidth="1"
										strokeLinecap="round"
										strokeDasharray="1 6"
										opacity="0.5"
									/>
									<circle
										cx={summit.x}
										cy={summit.y}
										r="4.8"
										fill="#060606"
										stroke="currentColor"
										strokeWidth="1.1"
										strokeOpacity="0.55"
									/>
									<circle
										cx={summit.x}
										cy={summit.y}
										r="2.6"
										fill="currentColor"
									/>
								</>
							)}
						</g>
					))
					.reverse()}
			</svg>
		</DrawingCard>
	);
}
