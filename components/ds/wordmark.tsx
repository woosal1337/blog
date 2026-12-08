import { cn } from "@/lib/utils";

/** The name in the header and the footer. Change it here only. */
export const WORDMARK = "Ege Çelebi";

export function Wordmark({ className }: { className?: string }) {
	return <span className={cn("wordmark", className)}>{WORDMARK}</span>;
}
