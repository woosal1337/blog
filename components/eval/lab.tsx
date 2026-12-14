"use client";
import { SectionLabel } from "@/components/ds/section-label";
import { formatPostDate } from "@/lib/blog-utils";
import { AccessError, type Run, type Trials, request } from "@/lib/eval";
import { type FormEvent, useState } from "react";
import { Renew, card, input, primary, secondary } from "./resource";

function Result({ run, previous }: { run: Run; previous?: Run }) {
	return (
		<section className={card} aria-label="Run details">
			<h2 data-verbatim="" className="text-[17px] font-medium">
				{run.name}
			</h2>
			<div className="my-3 flex flex-wrap items-baseline gap-3">
				<strong className="text-[32px] font-semibold tracking-tight">
					{run.accuracy}
				</strong>
				<span className="text-ink-soft">
					{run.correct} of {run.rows.length} correct
				</span>
			</div>
			<p className="text-[14px] text-ink-soft">
				Each exact match earns one point. These practice cases cannot predict
				how a model will perform on real requests.
			</p>
			{previous && (
				<div className="mt-5 text-[14px] text-ink-soft">
					{run.changes ? (
						<>
							<p>
								Compared with <span data-verbatim="">{previous.name}</span>
							</p>
							<span>{run.changes.fixed.length} fixed</span> ·{" "}
							<span>
								{run.changes.regressed.length} new{" "}
								{run.changes.regressed.length === 1 ? "error" : "errors"}
							</span>
						</>
					) : (
						"The previous run used different cases."
					)}
				</div>
			)}
			<ol className="mt-5 divide-y divide-line border-t border-line">
				{run.rows.map((row) => (
					<li key={row.id} className="py-4">
						<div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-ink-soft">
							<code className="font-mono">{row.id}</code>
							<span>
								{run.changes?.fixed.includes(row.id)
									? "Fixed · "
									: run.changes?.regressed.includes(row.id)
										? "New error · "
										: ""}
								{row.pass ? "Match" : "Miss"}
							</span>
						</div>
						<p className="my-1">{row.input}</p>
						<p className="text-[13px] text-ink-mute">
							Expected <span className="text-ink-soft">{row.expected}</span> ·
							Predicted <span className="text-ink-soft">{row.actual}</span>
						</p>
					</li>
				))}
			</ol>
		</section>
	);
}
export function Lab({ initial }: { initial: Trials }) {
	const [name, setName] = useState("");
	const [text, setText] = useState("");
	const [runs, setRuns] = useState(initial.runs);
	const [selected, setSelected] = useState(0);
	const [pending, setPending] = useState(false);
	const [message, setMessage] = useState("");
	const [copy, setCopy] = useState("Copy prompt");
	async function submit(event: FormEvent) {
		event.preventDefault();
		if (pending) return;
		let values: unknown;
		try {
			values = JSON.parse(text);
		} catch {
			setMessage("Enter a JSON object with one label for each request.");
			return;
		}
		setPending(true);
		let saved = false;
		try {
			const run = await request<{ accuracy: string; id: string }>("lab", {
				name,
				values,
			});
			saved = true;
			const fresh = await request<Trials>("lab");
			setRuns(fresh.runs);
			setSelected(
				Math.max(
					0,
					fresh.runs.findIndex((r) => r.id === run.id),
				),
			);
			setMessage(`Run saved · ${run.accuracy}`);
		} catch (error) {
			if (saved) setMessage("Run saved. Reload to see the result.");
			else
				setMessage(
					error instanceof AccessError && error.status === 400
						? "Give each request one label. Check the name and case IDs."
						: "retry",
				);
		} finally {
			setPending(false);
		}
	}
	return (
		<div className="space-y-6 [overflow-wrap:anywhere]">
			<details className={card}>
				<summary className="font-medium">Prompt and requests</summary>
				<pre
					data-verbatim=""
					className="my-5 whitespace-pre-wrap font-mono text-[13px] text-ink-soft"
				>
					{initial.prompt}
				</pre>
				<button
					type="button"
					className={secondary}
					onClick={async () => {
						try {
							await navigator.clipboard.writeText(initial.prompt);
							setCopy("Copied");
						} catch {
							setCopy("Select the prompt text to copy it");
						}
					}}
				>
					{copy}
				</button>
			</details>
			<form className={card} onSubmit={submit}>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<SectionLabel>Ticket routing</SectionLabel>
					<button
						type="button"
						disabled={pending}
						className={secondary}
						onClick={() => {
							setName("Hand-written sample");
							setText(JSON.stringify(initial.sample, null, 2));
							setMessage("");
						}}
					>
						Load sample
					</button>
				</div>
				<label className="mt-6 block text-[14px] text-ink-soft">
					Run name
					<input
						data-verbatim=""
						required
						maxLength={100}
						readOnly={pending}
						value={name}
						placeholder="Model and prompt version"
						className={input}
						onChange={(e) => {
							setName(e.target.value);
							setMessage("");
						}}
					/>
				</label>
				<label className="mt-5 block text-[14px] text-ink-soft">
					Predictions · JSON
					<textarea
						data-verbatim=""
						required
						readOnly={pending}
						value={text}
						rows={10}
						spellCheck={false}
						className={`${input} !font-mono sm:text-[14px]`}
						onChange={(e) => {
							setText(e.target.value);
							setMessage("");
						}}
					/>
				</label>
				<p className="my-4 text-[14px] text-ink-soft">
					Use billing, delivery, or account for each ID from r01 to r08.
				</p>
				<button type="submit" className={primary} disabled={pending}>
					{pending ? "Scoring…" : "Score and save"}
				</button>
				<div role="status" className="mt-2 text-[14px] text-ink-soft">
					{message === "retry" ? <Renew /> : message}
				</div>
			</form>
			{runs[selected] && (
				<Result run={runs[selected]} previous={runs[selected + 1]} />
			)}
			<section className="py-3">
				<SectionLabel>Run history</SectionLabel>
				{!runs.length && (
					<p className="mt-3 text-ink-mute">No saved runs yet.</p>
				)}
				{runs.map((run, i) => (
					<button
						key={run.id}
						type="button"
						aria-pressed={i === selected}
						onClick={() => setSelected(i)}
						className="mt-2 flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left text-ink-soft transition-colors hover:bg-white/[0.02] aria-pressed:bg-white/[0.05] aria-pressed:text-ink"
					>
						<span data-verbatim="" className="min-w-0">
							{run.name}
							<span className="block text-[13px] text-ink-mute">
								{formatPostDate(run.created)}
							</span>
						</span>
						{run.accuracy}
					</button>
				))}
			</section>
		</div>
	);
}
