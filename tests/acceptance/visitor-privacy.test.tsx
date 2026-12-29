import assert from "node:assert/strict";
import { CTALink } from "@/components/ds/cta-link";
import { EntryRow } from "@/components/ds/entry-row";
import { renderToStaticMarkup } from "react-dom/server";

const { mock } = require("bun:test");
mock.module("next/font/local", () => ({
	default: () => ({ variable: "font" }),
}));
const { default: RootLayout } = await import("@/app/layout");

const page = renderToStaticMarkup(
	<RootLayout>
		<EntryRow title="Post" href="/blog/example" />
		<CTALink external href="https://example.com/">
			Video
		</CTALink>
	</RootLayout>,
);

assert.ok(page.includes('href="/blog/example"'));
assert.ok(page.includes('href="https://example.com/"'));
assert.ok(!/\/oa\.js|data-collector|data-oa-/.test(page));
