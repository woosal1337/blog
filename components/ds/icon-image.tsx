import { siteMedia } from "@/lib/site-media";

export function IconImage({
	src,
	className,
	size = 16,
}: { src: string; className: string; size?: number }) {
	const image = (
		<img
			src={src}
			alt=""
			width={size}
			height={size}
			loading="lazy"
			className={className}
		/>
	);
	if (src !== siteMedia("/icons/refikanadol.png")) return image;

	return (
		<picture className="contents">
			<source
				media="(prefers-reduced-motion: no-preference)"
				type="image/webp"
				srcSet={siteMedia("/icons/refikanadol.webp")}
			/>
			{image}
		</picture>
	);
}
