import type { Config } from "tailwindcss";
import animations from "tailwindcss-animate";

// Courier New is a system font on macOS, iOS and Windows. Courier Prime is the
// web font for a device that does not have it.
const mono = ['"Courier New"', "var(--font-mono)", "Courier", "monospace"];

// One text style for the whole site: the size and the line height change at
// 768px only (see --fs and --lh in globals.css).
const base: [string, { lineHeight: string }] = [
	"var(--fs)",
	{ lineHeight: "var(--lh)" },
];

const config = {
	darkMode: ["class"],
	content: [
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx,mdx}",
		"./mdx-components.tsx",
	],
	prefix: "",
	theme: {
		extend: {
			fontFamily: {
				sans: mono,
				ui: mono,
				mono,
				serif: ["var(--font-serif)", "Georgia", '"Times New Roman"', "serif"],
			},
			fontSize: {
				base,
				meta: base,
				caption: base,
				label: base,
				footnote: base,
				body: base,
				subhead: base,
				eyebrow: base,
				title: base,
				headline: base,
				display: base,
			},
			// The typewriter grid: `u` is one character wide, `l` is one line high.
			spacing: {
				"1u": "var(--u)",
				"2u": "calc(var(--u) * 2)",
				"3u": "calc(var(--u) * 3)",
				"4u": "calc(var(--u) * 4)",
				"5u": "calc(var(--u) * 5)",
				"6u": "calc(var(--u) * 6)",
				"8u": "calc(var(--u) * 8)",
				hl: "calc(var(--lh) / 2)",
				"1l": "var(--lh)",
				"2l": "calc(var(--lh) * 2)",
				"3l": "calc(var(--lh) * 3)",
				"4l": "calc(var(--lh) * 4)",
				"5l": "calc(var(--lh) * 5)",
				"6l": "calc(var(--lh) * 6)",
				indent: "var(--indent)",
				pad: "var(--pad)",
				wide: "var(--pad-wide)",
				header: "var(--header-h)",
			},
			colors: {
				border: "rgb(var(--border) / <alpha-value>)",
				input: "rgb(var(--input) / <alpha-value>)",
				ring: "rgb(var(--ring) / <alpha-value>)",
				background: "rgb(var(--background) / <alpha-value>)",
				foreground: "rgb(var(--foreground) / <alpha-value>)",
				primary: {
					DEFAULT: "rgb(var(--primary) / <alpha-value>)",
					foreground: "rgb(var(--primary-foreground) / <alpha-value>)",
				},
				secondary: {
					DEFAULT: "rgb(var(--secondary) / <alpha-value>)",
					foreground: "rgb(var(--secondary-foreground) / <alpha-value>)",
				},
				destructive: {
					DEFAULT: "rgb(var(--destructive) / <alpha-value>)",
					foreground: "rgb(var(--destructive-foreground) / <alpha-value>)",
				},
				muted: {
					DEFAULT: "rgb(var(--muted) / <alpha-value>)",
					foreground: "rgb(var(--muted-foreground) / <alpha-value>)",
				},
				accent: {
					DEFAULT: "rgb(var(--accent) / <alpha-value>)",
					foreground: "rgb(var(--accent-foreground) / <alpha-value>)",
				},
				popover: {
					DEFAULT: "rgb(var(--popover) / <alpha-value>)",
					foreground: "rgb(var(--popover-foreground) / <alpha-value>)",
				},
				card: {
					DEFAULT: "rgb(var(--card) / <alpha-value>)",
					foreground: "rgb(var(--card-foreground) / <alpha-value>)",
				},
				paper: "rgb(var(--paper) / <alpha-value>)",
				"paper-2": "rgb(var(--paper-2) / <alpha-value>)",
				"paper-3": "rgb(var(--paper-3) / <alpha-value>)",
				ink: "rgb(var(--ink) / <alpha-value>)",
				"ink-soft": "rgb(var(--ink-soft) / <alpha-value>)",
				"ink-mute": "rgb(var(--ink-mute) / <alpha-value>)",
				line: "rgb(var(--line) / <alpha-value>)",
				"line-strong": "rgb(var(--line-strong) / <alpha-value>)",
				highlight: "rgb(var(--highlight) / <alpha-value>)",
				success: "rgb(var(--success) / <alpha-value>)",
			},
			borderRadius: {
				none: "0px",
				sm: "0px",
				DEFAULT: "0px",
				md: "0px",
				lg: "0px",
				xl: "0px",
				"2xl": "0px",
				"3xl": "0px",
				full: "0px",
			},
			transitionTimingFunction: {
				out: "cubic-bezier(0, 0, 0.58, 1)",
			},
			transitionDuration: {
				"240": "240ms",
			},
		},
	},
	plugins: [animations],
} satisfies Config;

export default config;
