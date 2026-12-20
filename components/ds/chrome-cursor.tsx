"use client";

import { useEffect, useRef, useState } from "react";

const PREFERENCE =
	"(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)";
const NATIVE =
	"input, textarea, select, [contenteditable], video, audio, iframe, [draggable=true], :disabled, [aria-disabled=true], .cursor-grab";
const LINK = "a[href], button, summary, [role=button], [role=link]";
const TEXT = "pre, code, article p, article li, article blockquote";

function shapeFor(target: Element) {
	if (target.closest(NATIVE)) return null;
	const cursor = getComputedStyle(target).cursor;
	if (cursor === "pointer") return "hand";
	if (cursor !== "auto" && cursor !== "default") return null;
	if (target.closest(LINK)) return "hand";
	return target.closest(TEXT) ? null : "arrow";
}

export function ChromeCursor() {
	const [enabled, setEnabled] = useState(false);
	const layer = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const media = matchMedia(PREFERENCE);
		const update = () => setEnabled(media.matches);
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);

	useEffect(() => {
		const pointer = layer.current;
		const image = pointer?.querySelector("img");
		if (!enabled || !pointer || !image) return;

		let target: Element | null = null;
		let idle: number;
		const hide = () => {
			target?.removeAttribute("data-chrome-target");
			target = null;
			pointer.hidden = true;
			pointer.removeAttribute("data-pressed");
			window.clearTimeout(idle);
		};

		const follow = (event: PointerEvent) => {
			const next = event.target;
			if (event.pointerType !== "mouse" || !(next instanceof Element)) {
				hide();
				return;
			}
			// Keep the system cursor until the first frame is available.
			if (!image.complete || !image.naturalWidth) return;
			if (target !== next) {
				target?.removeAttribute("data-chrome-target");
				target = next;
				const shape = shapeFor(next);
				pointer.hidden = !shape;
				if (!shape) return;
				next.setAttribute("data-chrome-target", "");
				pointer.dataset.shape = shape;
			}
			if (pointer.hidden) return;

			// Only the reflections and the press animate. The tip follows the mouse directly.
			pointer.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
			pointer.toggleAttribute("data-pressed", (event.buttons & 1) !== 0);
			image.style.animationPlayState = "running";
			window.clearTimeout(idle);
			idle = window.setTimeout(() => {
				image.style.animationPlayState = "paused";
			}, 4000);
		};

		const events = new AbortController();
		const options = { capture: true, passive: true, signal: events.signal };
		for (const type of [
			"pointermove",
			"pointerover",
			"pointerdown",
			"pointerup",
		] as const) {
			document.addEventListener(type, follow, options);
		}
		for (const type of [
			"pointercancel",
			"dragstart",
			"contextmenu",
			"keydown",
			"visibilitychange",
		]) {
			document.addEventListener(type, hide, options);
		}
		document.addEventListener("pointerleave", hide, { signal: events.signal });
		window.addEventListener("blur", hide, { signal: events.signal });
		return () => {
			events.abort();
			hide();
		};
	}, [enabled]);

	if (!enabled) return null;
	return (
		<div ref={layer} aria-hidden="true" className="chrome-cursor" hidden>
			<span>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img alt="" draggable={false} src="/chrome-cursor.webp" />
			</span>
		</div>
	);
}
