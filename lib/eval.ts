export type Entry = {
	slug: string;
	title: string;
	date: string;
	type: "Research" | "Note" | "Experiment";
	summary: string;
	prompt: string;
	completed: string | null;
	hasNote: boolean;
};
export type Note = {
	text: string;
	revision: number;
	updated: string | null;
	completed: string | null;
};
export type Run = {
	id: string;
	name: string;
	created: string;
	correct: number;
	accuracy: string;
	changes: { fixed: string[]; regressed: string[] } | null;
	rows: {
		id: string;
		input: string;
		actual: string;
		expected: string;
		pass: boolean;
	}[];
};
export type Trials = {
	prompt: string;
	sample: Record<string, string>;
	runs: Run[];
};

export function reader(slug: string) {
	return `/eval?read=${encodeURIComponent(slug)}`;
}
export function cover(slug: string) {
	return `/eval/api/cover?slug=${encodeURIComponent(slug)}`;
}
export function matches(entries: Entry[], query: string, filter: string) {
	const words = query.trim().toLowerCase().split(/\s+/);
	return entries.filter((entry) => {
		if (filter !== "All" && entry.type !== filter) return false;
		const text = [entry.title, entry.summary, entry.type, entry.prompt]
			.join(" ")
			.toLowerCase();
		return words.every((word) => text.includes(word));
	});
}
export class AccessError extends Error {
	constructor(readonly status: number) {
		super("The notebook could not load.");
	}
}
export async function request<T>(
	path: string,
	value?: unknown,
	signal?: AbortSignal,
): Promise<T> {
	const response = await fetch(`/eval/api/${path}`, {
		method: value === undefined ? "GET" : "POST",
		headers:
			value === undefined ? undefined : { "Content-Type": "application/json" },
		body: value === undefined ? undefined : JSON.stringify(value),
		credentials: "same-origin",
		cache: "no-store",
		redirect: "manual",
		referrerPolicy: "no-referrer",
		signal,
	});
	if (
		!response.ok ||
		!response.headers.get("Content-Type")?.startsWith("application/json")
	)
		throw new AccessError(response.status);
	return response.json();
}
