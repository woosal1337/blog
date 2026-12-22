"use client";

import { PRESETS, setSharedPresetMode } from "metal-fx";
import { useEffect } from "react";

export function useSilverMetal(theme: "dark" | "light") {
	useEffect(() => {
		try {
			setSharedPresetMode({
				...PRESETS.silver.modes[theme],
				shiftRed: 0,
				shiftBlue: 0,
			});
		} catch {}
	}, [theme]);
}
