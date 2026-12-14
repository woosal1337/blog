import { Notebook } from "@/components/eval/notebook";
import type { Metadata } from "next";
import { Suspense } from "react";
export const metadata: Metadata = {
	title: "Eval",
	description: "A private notebook for AI evaluation.",
	robots: { index: false, follow: false },
	referrer: "no-referrer",
};
export default function EvalSection() {
	return (
		<Suspense
			fallback={
				<div
					className="mx-auto max-w-column px-6 py-20 font-ui text-ink-mute"
					role="status"
				>
					Opening Eval…
				</div>
			}
		>
			<Notebook />
		</Suspense>
	);
}
