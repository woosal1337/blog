import "server-only";

import {
	ContourLogoMotion,
	type ContourLogoTrigger,
} from "@/components/ds/contour-logo-motion";
import { contourLogoMarkup } from "@/lib/contour-logo";
import { siteMedia } from "@/lib/site-media";

type AnimatedContourLogoProps = {
	className?: string;
	trigger?: ContourLogoTrigger;
};

export async function AnimatedContourLogo({
	className,
	trigger = "load",
}: AnimatedContourLogoProps) {
	const contourMarkup = (await contourLogoMarkup()).replaceAll(
		"<path ",
		'<path pathLength="1" ',
	);
	return (
		<ContourLogoMotion className={className} trigger={trigger}>
			<span
				className="contour-logo-motion__art"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: the markup is the contour SVG of the site media, and lib/contour-logo.ts checks its hash
				dangerouslySetInnerHTML={{ __html: contourMarkup }}
			/>
			<img
				src={siteMedia("/contour-logo/contour-logo-chrome.png")}
				alt=""
				className="contour-logo-motion__chrome"
				loading="lazy"
			/>
		</ContourLogoMotion>
	);
}
