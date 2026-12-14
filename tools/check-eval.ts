import { strict as assert } from "node:assert";
import { formatPostDate } from "../lib/blog-utils";
import { type Entry, matches, reader } from "../lib/eval";
const entry: Entry = {
	slug: "test",
	type: "Model research",
	date: "2025-01-01",
	summary: "Check a score",
	title: "Sample",
	source: "Publisher",
};
const entries = [entry, { ...entry, type: "Result" as const, slug: "test-2" }];
assert.deepEqual(matches(entries, " SAMPLE   score ", "Model research"), [
	entry,
]);
assert.equal(matches(entries, "", "All").length, 2);
assert.equal(matches(entries, "unmatched", "Result").length, 0);
assert.equal(reader("sample&draft"), "/eval?read=sample%26draft");
assert.equal(formatPostDate("2026-12-14"), "Dec 14, 2026");
console.log("Eval links and filters passed.");
