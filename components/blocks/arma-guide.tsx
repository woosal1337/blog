import geometry from "@/data/arma.json";
import { workMedia } from "@/lib/works-media";
import type { ReactNode } from "react";

const LABEL = "fill-ink-soft font-mono";
const DIAMETER = 276;
const STAR_RATIO = 0.642;
const CRESCENT_Y = 336;

function crescentPath(diameter: number, x: number, y: number): string {
	const outer = diameter / 2;
	const inner = 0.4 * diameter;
	const shift = diameter / 8;
	const rise = (outer ** 2 - inner ** 2 + shift ** 2) / (2 * shift);
	const reach = Math.sqrt(outer ** 2 - rise ** 2);
	const left = `${(x - reach).toFixed(2)} ${(y - rise).toFixed(2)}`;
	const right = `${(x + reach).toFixed(2)} ${(y - rise).toFixed(2)}`;
	return `M${left}A${outer} ${outer} 0 1 0 ${right}A${inner} ${inner} 0 1 1 ${left}Z`;
}

function starPath(diameter: number, x: number, y: number): string {
	const long = diameter / 4;
	const short = (long * Math.sin(Math.PI / 10)) / Math.sin((3 * Math.PI) / 10);
	const points = Array.from({ length: 10 }, (_, i) => {
		const radius = i % 2 === 0 ? long : short;
		const angle = (-90 + 36 * i) * (Math.PI / 180);
		return `${(x + radius * Math.cos(angle)).toFixed(2)} ${(y + radius * Math.sin(angle)).toFixed(2)}`;
	});
	return `M${points.join("L")}Z`;
}

function Measure({
	from: [x1, y1],
	to: [x2, y2],
	label,
	at: [x, y],
	anchor = "middle",
	size,
}: {
	from: [number, number];
	to: [number, number];
	label: ReactNode;
	at: [number, number];
	anchor?: "start" | "middle" | "end";
	size: string;
}) {
	const flat = y1 === y2;
	const tick = 10;
	const ends = [
		[x1, y1],
		[x2, y2],
	];
	return (
		<g>
			<path
				d={`M${x1} ${y1}L${x2} ${y2}${ends
					.map(([a, b]) =>
						flat
							? `M${a} ${b - tick}V${b + tick}`
							: `M${a - tick} ${b}H${a + tick}`,
					)
					.join("")}`}
				className="stroke-ink-mute"
				strokeWidth="1.6"
				fill="none"
			/>
			<text
				x={x}
				y={y}
				dy="0.35em"
				textAnchor={anchor}
				className={`${LABEL} ${size}`}
			>
				{label}
			</text>
		</g>
	);
}

export function ArmaBlueprint() {
	const size = "text-[40px] sm:text-[25px]";
	return (
		<svg
			viewBox="-715 -120 1450 1290"
			className="block w-full"
			role="img"
			aria-label="Blueprint of the shield: 900 units wide, 1,040 high, with a flat top of 558 units and 81 beads"
		>
			<g className="stroke-line" strokeWidth="1.2" fill="none">
				{Array.from({ length: 11 }, (_, i) => -500 + i * 100).map((v) => (
					<path key={v} d={`M${v} -20V1060`} opacity="0.5" />
				))}
				{Array.from({ length: 11 }, (_, i) => i * 104).map((v) => (
					<path key={v} d={`M-500 ${v}H500`} opacity="0.5" />
				))}
				<path d="M0 -40V1080" strokeWidth="2" strokeDasharray="14 8" />
			</g>
			<g fill="none" strokeLinejoin="round">
				<path d={geometry.outline} className="stroke-ink" strokeWidth="4" />
				<path d={geometry.field} className="stroke-ink" strokeWidth="2.4" />
				{geometry.beads.map(([x, y]) => (
					<circle
						key={`${x},${y}`}
						cx={x}
						cy={y}
						r="9.5"
						className="stroke-ink-soft"
						strokeWidth="1.8"
					/>
				))}
				<path
					d={crescentPath(DIAMETER, 0, CRESCENT_Y)}
					className="stroke-ink"
					strokeWidth="2.8"
				/>
				<path
					d={starPath(DIAMETER, 0, CRESCENT_Y - STAR_RATIO * DIAMETER)}
					className="stroke-ink"
					strokeWidth="2.8"
				/>
				<path d={geometry.wolf} className="stroke-ink" strokeWidth="2.8" />
				<path d={geometry.spear} className="stroke-ink" strokeWidth="2.2" />
			</g>
			<Measure
				from={[-279, -52]}
				to={[279, -52]}
				label="558"
				at={[0, -88]}
				size={size}
			/>
			<Measure
				from={[-450, 1100]}
				to={[450, 1100]}
				label="900"
				at={[0, 1142]}
				size={size}
			/>
			<Measure
				from={[556, 0]}
				to={[556, 1040]}
				label="1,040"
				at={[580, 520]}
				anchor="start"
				size={size}
			/>
			<Measure
				from={[-520, 0]}
				to={[-520, 140]}
				label="140"
				at={[-544, 70]}
				anchor="end"
				size={size}
			/>
			<Measure
				from={[-520, 140]}
				to={[-520, 624]}
				label="484"
				at={[-544, 382]}
				anchor="end"
				size={size}
			/>
			<Measure
				from={[-520, 624]}
				to={[-520, 1040]}
				label="416"
				at={[-544, 832]}
				anchor="end"
				size={size}
			/>
		</svg>
	);
}

export function ArmaCrescent() {
	const diameter = DIAMETER;
	const star = -STAR_RATIO * diameter;
	const size = "text-[21px] sm:text-[13px]";
	return (
		<svg
			viewBox="-330 -280 660 520"
			className="block w-full"
			role="img"
			aria-label="The crescent and the star with the ratios of the flag law"
		>
			<g className="stroke-line" strokeWidth="1" fill="none">
				<path d="M0 -270V150M-250 0H250" />
			</g>
			<g
				className="stroke-ink-mute"
				strokeWidth="1"
				strokeDasharray="5 5"
				fill="none"
			>
				<circle r={diameter / 2} />
				<circle cy={-diameter / 8} r={0.4 * diameter} />
				<circle cy={star} r={diameter / 4} />
			</g>
			<g className="stroke-ink" strokeWidth="2.2" fill="none">
				<path d={crescentPath(diameter, 0, 0)} />
				<path d={starPath(diameter, 0, star)} strokeLinejoin="round" />
			</g>
			<Measure
				from={[-diameter / 2, 208]}
				to={[diameter / 2, 208]}
				label="D"
				at={[0, 229]}
				size={size}
			/>
			<Measure
				from={[-196, star]}
				to={[-196, 0]}
				label="0.642 D"
				at={[-212, star / 2]}
				anchor="end"
				size={size}
			/>
			<Measure
				from={[176, -diameter / 8]}
				to={[176, 0]}
				label="0.125 D"
				at={[192, -diameter / 16]}
				anchor="start"
				size={size}
			/>
			<Measure
				from={[-0.4 * diameter, 160]}
				to={[0.4 * diameter, 160]}
				label="0.8 D"
				at={[0, 181]}
				size={size}
			/>
			<Measure
				from={[-diameter / 4, -262]}
				to={[diameter / 4, -262]}
				label="0.5 D"
				at={[84, -262]}
				anchor="start"
				size={size}
			/>
		</svg>
	);
}

export function ArmaSizes() {
	const full = workMedia("arma/front");
	const flat = workMedia("arma/mark");
	const steps = [
		{ px: 220, file: full, form: "3D arms" },
		{ px: 128, file: full, form: "3D arms" },
		{ px: 64, file: flat, form: "Flat mark" },
		{ px: 32, file: flat, form: "Flat mark" },
	];
	return (
		<ul className="flex flex-wrap items-end justify-around gap-x-6 gap-y-8 px-4 py-10">
			{steps.map(({ px, file, form }) => (
				<li key={px} className="flex flex-col items-center gap-4">
					<img
						src={file.src}
						srcSet={file.srcSet}
						sizes={`${px}px`}
						width={file.width}
						height={file.height}
						alt={`${form}, ${px} px high`}
						loading="lazy"
						className="w-auto"
						style={{ height: px }}
					/>
					<span className="text-center font-mono text-[11.5px] leading-[1.6] text-ink-soft">
						{px} px
						<br />
						{form}
					</span>
				</li>
			))}
		</ul>
	);
}
