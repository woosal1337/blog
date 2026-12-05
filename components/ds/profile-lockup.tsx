import { cn } from "@/lib/utils";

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
		<div className={cn("min-w-0 leading-tight", className)}>
			<h1 className="font-ui text-[16px] font-medium text-ink">{name}</h1>
			<p className="font-ui text-[16px] text-ink-mute">{tagline}</p>
		</div>
	);
}
