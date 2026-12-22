import { contourGeometry, generateContour } from "@/lib/contour";

const SEED = "Ege";
const mono = "font-mono fill-ink-soft";

type Point = { x: number; y: number };

const path = (points: Point[]) =>
	`M${points.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join("L")}Z`;

/** The eight lines on their base circles, with the numbers that make them. */
export async function ContourBlueprint() {
	const { rings, offset } = await contourGeometry(SEED);
	const bases = rings.map((_, c) => ({
		x: 128 + offset.x * c,
		y: 128 + offset.y * c,
		r: 18 + (c * (100 - 18)) / rings.length,
	}));
	return (
		<div className="aspect-square sm:aspect-[4/3]">
			<svg
				viewBox="-72 -22 400 300"
				preserveAspectRatio="xMidYMid slice"
				className="size-full"
				role="img"
				aria-label="Blueprint of the mark: eight lines around eight dashed circles on a grid of 256 units"
			>
				<g className="stroke-line" strokeWidth="0.35" fill="none">
					{Array.from({ length: 9 }, (_, i) => i * 32).map((v) => (
						<path key={v} d={`M${v} 0V256M0 ${v}H256`} opacity="0.55" />
					))}
					<path d="M128 -8V264M-8 128H264" strokeWidth="0.6" />
				</g>
				{[0, 64, 128, 192, 256].map((v) => (
					<g key={v} fontSize="5.6" className={`${mono} max-sm:hidden`}>
						<text x={v} y="-11" textAnchor="middle">
							{v}
						</text>
						<text x="-11" y={v} dy="0.35em" textAnchor="end">
							{v}
						</text>
					</g>
				))}
				<g fill="none" className="stroke-ink-mute" strokeWidth="0.45">
					{bases.map(({ x, y, r }) => (
						<circle key={r} cx={x} cy={y} r={r} strokeDasharray="1.6 1.6" />
					))}
				</g>
				<g fill="none" className="stroke-ink" strokeWidth="0.9">
					{rings.map((points, c) => (
						<path key={c} d={path(points)} strokeLinejoin="round" />
					))}
				</g>
				{bases.map(({ r }, c) => {
					const from = rings[c].reduce((a, b) => (b.x > a.x ? b : a));
					const y = 30 + (rings.length - 1 - c) * 13;
					return (
						<g key={r}>
							<path
								d={`M${from.x} ${from.y}L252 ${y}H258`}
								fill="none"
								className="stroke-ink-mute"
								strokeWidth="0.3"
							/>
							<circle cx={from.x} cy={from.y} r="1.1" className="fill-ink" />
							<text
								x="262"
								y={y}
								dy="0.35em"
								className={`${mono} text-[10px] sm:text-[5.6px]`}
							>
								{c + 1}
								<tspan className="max-sm:hidden"> r {r.toFixed(2)}</tspan>
							</text>
						</g>
					);
				})}
			</svg>
		</div>
	);
}

/** The four waves that bend each circle, one at a time. */
export async function ContourWaves() {
	const { harmonics } = await contourGeometry(SEED);
	return (
		<ul className="my-8 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-x-4">
			{harmonics.map(({ freq, amp, phase }, i) => {
				const points = Array.from({ length: 181 }, (_, k) => {
					const t = (k / 180) * Math.PI * 2;
					const r = 68 + amp * 1.6 * Math.sin(freq * t + phase);
					return { x: Math.cos(t) * r, y: Math.sin(t) * r };
				});
				return (
					<li key={i}>
						<svg
							viewBox="-100 -100 200 200"
							className="block w-full rounded-[12px] border border-line bg-[#0a0a0a]"
							fill="none"
							aria-hidden="true"
						>
							<circle
								r="68"
								className="stroke-ink-mute"
								strokeWidth="0.8"
								strokeDasharray="3 3"
							/>
							<path d={path(points)} className="stroke-ink" strokeWidth="1.6" />
						</svg>
						<p className="mt-2.5 font-ui text-[13px] leading-snug text-ink-soft">
							{freq} waves, {amp.toFixed(1)} units high
						</p>
					</li>
				);
			})}
		</ul>
	);
}

/** The same lines as height steps of one hill. */
export async function ContourLayers() {
	const { rings } = await contourGeometry(SEED);
	const lift = 17;
	const layers = rings.map((points, c) =>
		points.map(({ x, y }) => ({
			x: (x - y) * 0.866,
			y: (x + y) * 0.5 - (rings.length - 1 - c) * lift,
		})),
	);
	const all = layers.flat();
	const [left, top] = [
		Math.min(...all.map((p) => p.x)),
		Math.min(...all.map((p) => p.y)),
	];
	const [right, bottom] = [
		Math.max(...all.map((p) => p.x)),
		Math.max(...all.map((p) => p.y)),
	];
	const pad = 18;
	return (
		<svg
			viewBox={`${left - pad} ${top - pad} ${right - left + 2 * pad} ${bottom - top + 2 * pad}`}
			className="mx-auto block max-h-[560px] w-full"
			role="img"
			aria-label="The eight lines lifted into a hill, with ribs between them"
			fill="none"
		>
			{[...layers].reverse().map((_, i) => {
				const c = layers.length - 1 - i;
				const points = layers[c];
				return (
					<g key={c}>
						{c < layers.length - 1 && (
							<path
								d={points
									.filter((_, k) => k % 8 === 0 && k < points.length - 1)
									.map((p, k) => {
										const q = layers[c + 1][k * 8];
										return `M${p.x.toFixed(2)} ${p.y.toFixed(2)}L${q.x.toFixed(2)} ${q.y.toFixed(2)}`;
									})
									.join("")}
								className="stroke-ink-mute"
								strokeWidth="0.45"
							/>
						)}
						<path
							d={path(points)}
							fill="#0a0a0a"
							fillOpacity="0.72"
							className="stroke-ink"
							strokeWidth="1"
						/>
					</g>
				);
			})}
		</svg>
	);
}

/** Real pixel sizes. The small version keeps one line width, like the post icons. */
export async function ContourSizes() {
	const mark = await generateContour(SEED);
	const small = await generateContour(SEED, "#f5f5f5", {
		nonScalingStroke: true,
		strokeWidth: 0.5,
	});
	// The box of the file has empty edges. Cut them, so the label gives the height of the mark.
	const cut = (svg: string) =>
		svg.replace(/viewBox="[^"]+"/, 'viewBox="40 22.5 198 198"');
	return (
		<ul className="flex flex-wrap items-end justify-around gap-x-8 gap-y-8 px-6 py-10">
			{[
				{ px: 160, svg: mark },
				{ px: 64, svg: mark },
				{ px: 32, svg: small, note: "small" },
				{ px: 24, svg: small, note: "small" },
			].map(({ px, svg, note }) => (
				<li key={px} className="flex flex-col items-center gap-4">
					<span
						aria-hidden="true"
						className="block [&_svg]:size-full"
						style={{ width: px, height: px }}
						// biome-ignore lint/security/noDangerouslySetInnerHtml: lib/contour.ts makes this markup
						dangerouslySetInnerHTML={{ __html: cut(svg) }}
					/>
					<span className="font-mono text-[12px] text-ink-soft">
						{px} px{note ? `, ${note}` : ""}
					</span>
				</li>
			))}
		</ul>
	);
}
