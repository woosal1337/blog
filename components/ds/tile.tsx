import { cn } from "@/lib/utils";
import { SmartLink } from "./smart-link";

export type TileProps = {
	href?: string;
	onClick?: () => void;
	name: string;
	/** The second line, in the soft ink. */
	line?: string;
	/** A longer text below the two lines. */
	note?: string;
	image?: string;
	alt?: string;
	/** A CSS aspect ratio. The default is the 2:3 portrait. */
	ratio?: string;
	/** `logo` shows the image as a mark on a black square in the center. */
	fit?: "cover" | "logo";
	position?: string;
	imageClassName?: string;
	/** A short label at the top right of the image. */
	mark?: string;
	eager?: boolean;
	className?: string;
};

/** One cell of a list grid: the image, then the name and one line below it. */
export function Tile({
	href,
	onClick,
	name,
	line,
	note,
	image,
	alt = "",
	ratio = "2 / 3",
	fit = "cover",
	position,
	imageClassName,
	mark,
	eager,
	className,
}: TileProps) {
	const body = (
		<>
			<span className="media" style={{ aspectRatio: ratio }}>
				{image && fit === "logo" && (
					<span className="logo-box">
						<img src={image} alt={alt} loading="lazy" decoding="async" />
					</span>
				)}
				{image && fit === "cover" && (
					<img
						src={image}
						alt={alt}
						loading={eager ? "eager" : "lazy"}
						decoding="async"
						style={{ objectPosition: position }}
						className={imageClassName}
					/>
				)}
				{mark && (
					<span className="mark caps absolute right-pad top-1l">{mark}</span>
				)}
			</span>
			<span className="block px-pad pt-1l">
				<span className="caps block">{name}</span>
				{line && <span className="block text-ink-soft">{line}</span>}
				{note && (
					<span className="mt-hl line-clamp-4 block text-ink-soft">{note}</span>
				)}
			</span>
		</>
	);
	const classes = cn("block pb-2l text-left", className);
	if (href) {
		return (
			<SmartLink href={href} className={classes}>
				{body}
			</SmartLink>
		);
	}
	return (
		<button type="button" onClick={onClick} className={classes}>
			{body}
		</button>
	);
}
