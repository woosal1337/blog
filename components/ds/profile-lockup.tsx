import { GlassButtonSurface } from "@/components/ds/glass-button";
import { cn } from "@/lib/utils";
import Image from "next/image";

type ProfileLockupProps = {
	name: string;
	tagline: React.ReactNode;
	className?: string;
};

export function ProfileLockup({
	name,
	tagline,
	className,
}: ProfileLockupProps) {
	return (
		<div className={cn("flex items-center gap-3", className)}>
			<span className="liquid-press group flex shrink-0 rounded-[999px]">
				{/* border-0: the border of the server-rendered ring adds 2 px, and the name then moves at load. */}
				<GlassButtonSurface size={40} className="border-0">
					{null}
				</GlassButtonSurface>
				{/* A sibling of the ring, not its content: metal-fx hides its content until the first frame, and the picture then blinks at load. */}
				<Image
					src="/pfp.png"
					alt=""
					width={40}
					height={40}
					priority
					className="pointer-events-none absolute inset-0 z-10 size-10 rounded-[999px] transition-transform duration-200 ease-house group-active:scale-[0.8]"
				/>
			</span>
			<div className="min-w-0 leading-tight">
				<h1 className="font-ui text-[16px] font-medium text-ink">{name}</h1>
				<p className="font-ui text-[16px] text-ink-mute">{tagline}</p>
			</div>
		</div>
	);
}
