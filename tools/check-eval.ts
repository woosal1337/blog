import { strict as assert } from "node:assert";
import { type Entry, matches, reader } from "../lib/eval";
const entry: Entry = {
	slug: "test",
	type: "Research",
	date: "2025-01-01",
	summary: "Check a score",
	title: "Sample",
	prompt: "Find the error.",
	completed: null,
	hasNote: false,
};
const entries = [entry, { ...entry, type: "Note" as const, slug: "test-2" }];
assert.deepEqual(matches(entries, " SAMPLE   score ", "Research"), [entry]);
assert.equal(matches(entries, "", "All").length, 2);
assert.equal(matches(entries, "unmatched", "Note").length, 0);
assert.equal(reader("sample&draft"), "/eval?read=sample%26draft");
console.log("Eval links and filters passed.");
