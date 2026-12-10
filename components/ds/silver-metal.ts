"use client";

import { PRESETS, setSharedPresetMode } from "metal-fx";
import { useEffect } from "react";

// All metal-fx instances share one renderer, and MetalBadge always asks for "chromatic". This gives all of them the neutral silver of the profile picture.
export function useSilverMetal(theme: "dark" | "light") {
	useEffect(() => {
		// setSharedPresetMode starts the renderer and throws without WebGL2. An error here would take the page down.
		try {
			setSharedPresetMode({
				...PRESETS.silver.modes[theme],
				shiftRed: 0,
				shiftBlue: 0,
			});
		} catch {}
	}, [theme]);
}
