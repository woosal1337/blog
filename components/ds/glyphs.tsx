import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

/** The tier mark before a link. It takes one character cell. */
export function Tier(props: Props) {
	return (
		<svg viewBox="0 0 8 16" aria-hidden="true" className="glyph" {...props}>
			<path d="M2 6.25 7 9 2 11.75Z" />
		</svg>
	);
}

/** The diamond before a lettered link. It takes one character cell. */
export function Diamond(props: Props) {
	return (
		<svg viewBox="0 0 8 16" aria-hidden="true" className="glyph" {...props}>
			<path d="M4 6 7 9 4 12 1 9Z" />
		</svg>
	);
}

export function Arrow(props: Props) {
	return (
		<svg viewBox="0 0 20 10" aria-hidden="true" className="arrow" {...props}>
			<path d="M0 5h19M15 1l4 4-4 4" />
		</svg>
	);
}

function Icon({ d, ...props }: Props & { d: string }) {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true" className="icon" {...props}>
			<path d={d} />
		</svg>
	);
}

export const IconMenu = (props: Props) => (
	<Icon d="M7 10h10M7 14h10" {...props} />
);
export const IconSearch = (props: Props) => (
	<Icon
		d="M15.5 11a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM14.3 14.3 18 18"
		{...props}
	/>
);
export const IconClose = (props: Props) => (
	<Icon d="M7.5 7.5l9 9M16.5 7.5l-9 9" {...props} />
);
export const IconBack = (props: Props) => (
	<Icon d="M14 7.5 9.5 12l4.5 4.5" {...props} />
);
export const IconAsterisk = (props: Props) => (
	<Icon d="M12 6v12M6.8 9l10.4 6M17.2 9 6.8 15" {...props} />
);
export const IconPerson = (props: Props) => (
	<Icon
		d="M14.5 8.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM7 18v-1.5A3.5 3.5 0 0 1 10.5 13h3a3.5 3.5 0 0 1 3.5 3.5V18"
		{...props}
	/>
);
export const IconFeed = (props: Props) => (
	<Icon d="M7 17h.01M7 12a5 5 0 0 1 5 5M7 7a10 10 0 0 1 10 10" {...props} />
);
export const IconFilter = (props: Props) => (
	<Icon d="M6 9h12M8 12h8M10 15h4" {...props} />
);
