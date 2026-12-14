import { Archive } from "@/components/eval/archive";
import type { Metadata } from "next";
import { Suspense } from "react";
export const metadata: Metadata = {
	title: "Eval",
	description: "Model research, benchmarks and evaluation results.",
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
			<Archive />
		</Suspense>
	);
}
