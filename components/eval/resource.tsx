"use client";
import { request } from "@/lib/eval";
import { type ReactNode, useEffect, useState } from "react";

export function Resource<T>({
	path,
	children,
}: { path: string; children: (data: T) => ReactNode }) {
	const [data, setData] = useState<T>();
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		const controller = new AbortController();
		request<T>(path, undefined, controller.signal)
			.then((result) => {
				if (!controller.signal.aborted) setData(result);
			})
			.catch(() => {
				if (!controller.signal.aborted) setFailed(true);
			});
		return () => controller.abort();
	}, [path]);
	if (failed)
		return (
			<div role="alert" className="py-14 text-ink-soft">
				The notebook could not load.{" "}
				<button
					className="underline underline-offset-4"
					type="button"
					onClick={() => location.reload()}
				>
					Try again
				</button>
			</div>
		);
	if (!data)
		return (
			<p role="status" className="py-14 text-ink-mute">
				Opening Eval…
			</p>
		);
	return children(data);
}
export function Renew() {
	return (
		<span role="alert" className="text-[14px] text-ink-soft">
			Keep this tab open.{" "}
			<a
				href="/eval"
				target="_blank"
				rel="noreferrer"
				className="text-ink underline underline-offset-4"
			>
				Sign in again
			</a>{" "}
			in a new tab. Then try again.
		</span>
	);
}
export const primary =
	"inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-ink px-4 py-2 font-ui text-[14px] font-medium text-paper transition-opacity duration-200 hover:opacity-85 disabled:opacity-40";
export const secondary =
	"inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-line bg-white/[0.03] px-4 py-2 font-ui text-[14px] text-ink-soft transition-colors duration-200 ease-house hover:border-line-strong hover:text-ink disabled:opacity-40";
export const input =
	"mt-3 block w-full rounded-[12px] border border-line bg-[#101010] px-4 py-3 font-ui text-[16px] leading-relaxed text-ink placeholder:text-ink-mute focus:border-line-strong";
export const card =
	"min-w-0 rounded-[16px] border border-line bg-[#0a0a0a] p-5 sm:p-6";
export const heading =
	"font-ui text-[clamp(26px,4vw,34px)] font-semibold leading-[1.12] tracking-tight text-ink";
