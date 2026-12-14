import { cn } from "@/lib/utils";
import { LockKeyhole } from "lucide-react";

export function EvalLink({ className }: { className?: string }) {
	return (
		<a
			href="/eval"
			title="Private research archive"
			aria-label="Eval, private research archive"
			className={cn(
				"inline-flex items-center gap-1.5 font-ui text-ink-soft transition-colors duration-200 ease-house hover:text-ink",
				className,
			)}
		>
			Eval
			<LockKeyhole aria-hidden size={13} strokeWidth={1.5} />
		</a>
	);
}
