"use client";

import { generateContour } from "@/lib/contour";
import environment from "@/tools/chrome-contour/env.jpg";
import { useEffect, useRef, useState } from "react";

type Frame = { image: ImageData; complete: boolean };

const BACKGROUND_COLOR = "#101010";

function slugify(value: string) {
	return (
		value
			.trim()
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/(^-|-$)/g, "") || "contour"
	);
}

function triggerDownload(url: string, filename: string) {
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = filename;
	document.body.appendChild(anchor);
	anchor.click();
	document.body.removeChild(anchor);
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadSvg(svg: string, filename: string) {
	const blob = new Blob([svg], { type: "image/svg+xml" });
	triggerDownload(URL.createObjectURL(blob), filename);
}

// Use the same light map as the Blender renders.
async function readLightMap() {
	const image = new Image();
	image.src = environment.src;
	await image.decode();
	const canvas = document.createElement("canvas");
	canvas.width = 160;
	canvas.height = 80;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("The browser cannot read the light map.");
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
	return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

export function ContourPlayground() {
	const [name, setName] = useState("");
	const seed = name.trim().toLowerCase();
	const [mark, setMark] = useState<{
		seed: string;
		svg: string;
		complete: boolean;
	} | null>(null);
	const [transparentPng, setTransparentPng] = useState(false);
	const [error, setError] = useState("");
	const [retry, setRetry] = useState(0);
	const canvas = useRef<HTMLCanvasElement>(null);
	const lightMap = useRef<ImageData | null>(null);

	useEffect(() => {
		if (!seed) {
			setMark(null);
			setError("");
			return;
		}
		let active = true;
		let worker: Worker | undefined;
		setError("");
		const fail = () => {
			if (active) setError("This browser could not draw the chrome finish.");
			worker?.terminate();
		};
		const timer = setTimeout(
			async () => {
				try {
					const [svg, light] = await Promise.all([
						generateContour(seed),
						lightMap.current ?? readLightMap(),
					]);
					if (!active) return;
					lightMap.current = light;
					worker = new Worker(
						new URL("../../lib/contour.worker.ts", import.meta.url),
					);
					worker.onerror = fail;
					worker.onmessage = ({ data }: MessageEvent<Frame | null>) => {
						if (!active) return;
						if (data?.complete) worker?.terminate();
						const preview = canvas.current;
						const ctx = preview?.getContext("2d");
						if (!data || !preview || !ctx) return fail();
						preview.width = data.image.width;
						preview.height = data.image.height;
						ctx.putImageData(data.image, 0, 0);
						setMark({ seed, svg, complete: data.complete });
					};
					worker.postMessage({ seed, light });
				} catch {
					fail();
				}
			},
			retry ? 0 : 100,
		);
		return () => {
			active = false;
			clearTimeout(timer);
			worker?.terminate();
		};
	}, [seed, retry]);

	const filenameBase = `${slugify(seed)}-contour`;
	const ready = mark?.seed === seed;
	function downloadPng() {
		const preview = canvas.current;
		if (!ready || !mark.complete || !preview) return;
		const output = document.createElement("canvas");
		output.width = preview.width;
		output.height = preview.height;
		const ctx = output.getContext("2d");
		if (!ctx) return setError("The browser could not save the PNG.");
		if (!transparentPng) {
			ctx.fillStyle = BACKGROUND_COLOR;
			ctx.fillRect(0, 0, output.width, output.height);
		}
		ctx.drawImage(preview, 0, 0);
		output.toBlob((blob) => {
			if (!blob) return setError("The browser could not save the PNG.");
			triggerDownload(URL.createObjectURL(blob), `${filenameBase}.png`);
		}, "image/png");
	}

	return (
		<div className="not-prose my-10 rounded-[12px] border border-line bg-paper-2 p-6 sm:p-8">
			<input
				value={name}
				onChange={(event) => {
					setRetry(0);
					setName(event.target.value);
				}}
				placeholder="type a name, any name"
				aria-label="name or string to generate a mark from"
				autoComplete="off"
				spellCheck={false}
				className="h-11 w-full rounded-[10px] border border-line bg-paper px-3.5 font-ui text-[16px] sm:text-[14px] text-ink outline-none transition-colors duration-200 ease-house placeholder:text-ink-mute focus:border-line-strong"
			/>

			<div className="mx-auto mt-6 aspect-square w-full max-w-[300px]">
				<div className="relative grid h-full w-full grid-cols-1 place-items-center rounded-[12px] border border-line bg-paper p-6">
					<canvas
						ref={canvas}
						role="img"
						aria-label={`Liquid chrome mark for ${mark?.seed ?? seed}`}
						hidden={!mark}
						className={`aspect-square w-full transition-opacity duration-200 motion-reduce:transition-none ${ready ? "opacity-100" : "opacity-30"}`}
					/>
					<div
						aria-live="polite"
						className="absolute inset-x-3 text-center font-ui text-[13px] text-ink-mute"
					>
						{error ? (
							<>
								{error}{" "}
								<button
									type="button"
									className="underline"
									onClick={() => {
										setMark(null);
										setRetry((n) => n + 1);
									}}
								>
									Try again
								</button>
							</>
						) : !seed ? (
							"your mark appears here"
						) : !ready ? (
							"drawing your mark"
						) : null}
					</div>
				</div>
			</div>

			{mark && (
				<p className="mt-3 break-words text-center font-ui text-[12.5px] text-ink-mute">
					mark for “{mark.seed}”
				</p>
			)}
			{mark && (
				<div className="mx-auto mt-5 flex max-w-[300px] flex-col gap-3">
					<label className="flex cursor-pointer select-none items-center gap-2 font-ui text-[13px] text-ink-soft">
						<input
							type="checkbox"
							checked={transparentPng}
							onChange={(event) => setTransparentPng(event.target.checked)}
							className="h-3.5 w-3.5 accent-white"
						/>
						Transparent PNG background
					</label>
					<div className="grid grid-cols-2 gap-2">
						<button
							type="button"
							disabled={!ready}
							onClick={() => downloadSvg(mark.svg, `${filenameBase}.svg`)}
							className="liquid-press h-10 disabled:opacity-40 rounded-[10px] border border-line font-ui text-[13px] text-ink-soft transition-colors duration-200 ease-house hover:border-line-strong hover:text-ink"
						>
							Download SVG
						</button>
						<button
							type="button"
							disabled={!ready || !mark.complete}
							onClick={downloadPng}
							className="liquid-press h-10 disabled:opacity-40 rounded-[10px] border border-line font-ui text-[13px] text-ink-soft transition-colors duration-200 ease-house hover:border-line-strong hover:text-ink"
						>
							Download PNG
						</button>
					</div>
				</div>
			)}

			<p className="mt-8 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-ink-mute">
				deterministic · π-derived · runs in your browser
			</p>
		</div>
	);
}
