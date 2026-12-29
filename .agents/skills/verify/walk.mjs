import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import sharp from "sharp";

const [site, folder] = process.argv.slice(2);
if (!site || !folder) {
	throw new Error("Usage: node walk.mjs http://127.0.0.1:8791 WORK_FOLDER");
}
const shots = join(folder, "shots");
mkdirSync(shots, { recursive: true });
const { chromium } = createRequire(join(folder, "package.json"))(
	"playwright-core",
);

const browser = await chromium.launch();
const context = await browser.newContext({
	viewport: { width: 1280, height: 900 },
});
const hosts = [site, "https://works-media.chele.bi"];
await context.route(
	(url) => !hosts.includes(url.origin) && url.protocol.startsWith("http"),
	(route) => route.abort(),
);
const page = await context.newPage();
const problems = [];
page.on("request", (request) => {
	if (new URL(request.url()).pathname === "/oa.js")
		problems.push(`${page.url()} requests a visit tracker`);
});
page.on("pageerror", (error) => problems.push(`${page.url()} ${error}`));
page.on("response", (response) => {
	if (response.url().startsWith(site) && response.status() >= 400)
		problems.push(`${response.status()} ${response.url()}`);
});

async function open(path) {
	const response = await page.goto(site + path, { waitUntil: "load" });
	return response.status();
}

async function fetchPath(path, options) {
	return fetch(site + path, { redirect: "manual", ...options });
}

const flows = {
	async "visitor-privacy"() {
		for (const path of ["/blog/contour", "/videos/the-cure-for-ai-slop"]) {
			assert.equal(await open(path), 200, path);
			assert.equal(
				await page.locator("[data-collector], [data-oa-event]").count(),
				0,
				path,
			);
		}
	},

	async pages() {
		for (const path of [
			"/",
			"/about",
			"/blog",
			"/lab",
			"/projects",
			"/setup",
			"/stamps",
			"/videos",
			"/wall",
		]) {
			assert.equal(await open(path), 200, path);
			assert.ok(await page.title(), `${path} has a title`);
			assert.ok(
				(await page.locator("main").innerText()).trim(),
				`${path} has text`,
			);
			const name = path === "/" ? "home" : path.slice(1);
			await page.screenshot({ path: join(shots, `${name}.png`) });
			await page.setViewportSize({ width: 390, height: 844 });
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - innerWidth,
			);
			assert.ok(overflow <= 0, `${path} is ${overflow} px too wide on a phone`);
			await page.screenshot({ path: join(shots, `${name}-phone.png`) });
			await page.setViewportSize({ width: 1280, height: 900 });
		}
	},

	async posts() {
		await open("/blog");
		const links = await page
			.locator('a[href^="/blog/"]:not([href$=".xml"])')
			.evaluateAll((all) => [
				...new Set(all.map((link) => link.getAttribute("href"))),
			]);
		assert.ok(links.length > 5, `${links.length} posts in the list`);
		await page.locator(`a[href="${links[0]}"]`).first().click();
		await page.waitForURL(site + links[0]);
		for (const path of links) {
			assert.equal(await open(path), 200, path);
			assert.ok(
				await page.locator("article").count(),
				`${path} has an article`,
			);
			const image = await page
				.locator('meta[property="og:image"]')
				.first()
				.getAttribute("content");
			const card = await fetchPath(new URL(image).pathname);
			assert.equal(card.status, 200, image);
			assert.match(card.headers.get("content-type"), /^image\//, image);
			const picture = sharp(Buffer.from(await card.arrayBuffer()));
			await picture.stats();
			assert.equal((await picture.metadata()).width, 1200, image);
		}
		const feed = await (await fetchPath("/blog/rss.xml")).text();
		assert.equal(
			feed.match(/<item>/g).length,
			links.length,
			"posts in the feed",
		);
	},

	async lab() {
		await open("/lab");
		const work = page.locator('a[href^="/lab/"]').first();
		const path = await work.getAttribute("href");
		await work.click();
		await page.waitForURL(site + path);
		await page.getByRole("heading", { level: 1 }).waitFor();
		const pictures = page.locator("article img");
		assert.ok(await pictures.count(), `${path} has pictures`);
		for (const picture of await pictures.all()) {
			const source = await picture.evaluate((image) => image.src);
			if (!hosts.includes(new URL(source).origin)) continue;
			await picture.scrollIntoViewIfNeeded();
			await picture.evaluate((image) => image.decode());
		}
		await page.screenshot({ path: join(shots, "lab-work.png") });
		const partLinks = page.locator('nav[aria-label^="Parts"] a');
		if (await partLinks.count()) {
			const link = partLinks.first();
			const target = (await link.getAttribute("href")).slice(1);
			await link.click();
			await page.waitForURL(`${site}${path}#${target}`);
			await page.waitForFunction((id) => {
				const { top } = document.getElementById(id).getBoundingClientRect();
				return top >= 0 && top < window.innerHeight;
			}, target);
		}
		assert.equal((await fetchPath("/lab/no-such-work")).status, 404);
		assert.equal(await open("/setup"), 200);
		await page.getByRole("heading", { level: 1, name: /setup/i }).waitFor();
	},

	async cards() {
		const map = await (await fetchPath("/sitemap.xml")).text();
		const pictures = new Set();
		for (const [, address] of map.matchAll(/<loc>([^<]+)<\/loc>/g)) {
			const path = new URL(address).pathname;
			const html = await (await fetchPath(path)).text();
			const [, picture] =
				html.match(/property="og:image" content="([^"]+)"/) ?? [];
			assert.ok(picture, `${path} names a share picture`);
			const { origin, href, pathname } = new URL(picture);
			pictures.add(origin === hosts[1] ? href : pathname);
		}
		for (const path of pictures) {
			const card = path.startsWith("/")
				? await fetchPath(path)
				: await fetch(path);
			assert.equal(card.status, 200, path);
			assert.match(card.headers.get("content-type"), /^image\//, path);
			const bytes = Buffer.from(await card.arrayBuffer());
			assert.ok(bytes.length < 600_000, `${path} has ${bytes.length} bytes`);
			assert.ok((await sharp(bytes).metadata()).width >= 1200, path);
		}
	},

	async contour() {
		await open("/blog/contour");
		const name = page.getByLabel("name or string to generate a mark from");
		await name.scrollIntoViewIfNeeded();
		await name.fill("   ");
		assert.ok(await page.getByText("your mark appears here").isVisible());
		assert.equal(await page.getByText("Download PNG").count(), 0);
		await name.fill("ada");
		const png = page.getByRole("button", { name: "Download PNG" });
		await page.waitForFunction(
			() =>
				[...document.querySelectorAll("button")].some(
					(button) => button.textContent === "Download PNG" && !button.disabled,
				),
			null,
			{ timeout: 20000 },
		);
		await page.screenshot({ path: join(shots, "contour.png") });
		const [mark] = await Promise.all([
			page.waitForEvent("download"),
			page.getByRole("button", { name: "Download SVG" }).click(),
		]);
		assert.equal(mark.suggestedFilename(), "ada-contour.svg");
		assert.match(readFileSync(await mark.path(), "utf8"), /^<svg /);
		const [image] = await Promise.all([
			page.waitForEvent("download"),
			png.click(),
		]);
		assert.equal(image.suggestedFilename(), "ada-contour.png");
	},

	async videos() {
		await open("/videos");
		await page
			.locator('a[href="/videos/the-cure-for-ai-slop"]')
			.first()
			.click();
		await page.waitForURL(`${site}/videos/the-cure-for-ai-slop`);
		assert.equal(
			await page.locator("iframe").count(),
			0,
			"no player before play",
		);
		await page.getByRole("button", { name: /play/i }).first().click();
		const player = page.locator(
			'iframe[src^="https://www.youtube-nocookie.com"]',
		);
		await player.waitFor({ state: "attached" });
		const file = "asd-ste100/scripts/ste-lint.py";
		assert.equal(await open(`/videos/the-cure-for-ai-slop/kit/${file}`), 200);
		const shown = await page.locator("pre").first().innerText();
		const source = readFileSync(
			`videos/ep01-the-cure-for-ai-slop/${file}`,
			"utf8",
		);
		const comment = source.split("\n").find((line) => /^\s*# \w/.test(line));
		assert.ok(
			shown.toLowerCase().includes(comment.trim().toLowerCase()),
			`the kit page shows "${comment.trim()}"`,
		);
		await page.screenshot({ path: join(shots, "kit.png") });
	},

	async wall() {
		await open("/");
		await page.locator('a[href="/wall/paul-graham"]').first().click();
		await page.waitForURL(`${site}/wall/paul-graham`);
		await page
			.getByRole("heading", { level: 1, name: /paul graham/i })
			.waitFor();
		await page.screenshot({ path: join(shots, "wall-person.png") });
	},

	async cursor() {
		await open("/");
		await page.mouse.move(200, 200);
		await page.mouse.move(210, 210, { steps: 5 });
		await page.waitForSelector(".chrome-cursor:not([hidden])");
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.waitForSelector(".chrome-cursor", { state: "detached" });
		await page.emulateMedia({ reducedMotion: null });
	},

	async addresses() {
		const old = readFileSync("public/_redirects", "utf8")
			.split("\n")
			.filter((line) => line.startsWith("/"))
			.map((line) => line.replace("*", "any-page").split(" "));
		assert.ok(old.length > 5);
		const broken = [];
		for (const [from, to, status] of old) {
			const answer = await fetchPath(from);
			assert.equal(answer.status, Number(status), from);
			const target = new URL(answer.headers.get("location"), site);
			if (to.startsWith(hosts[1])) {
				assert.equal(target.href, to, from);
				const moved = await fetch(to, { method: "HEAD" });
				if (moved.status !== 200) broken.push(to);
				continue;
			}
			assert.equal(target.pathname, to);
			if ((await fetchPath(to)).status !== 200) broken.push(to);
		}
		assert.deepEqual(
			broken.filter((path) => !path.includes("/kit/ste-writing/")),
			[],
			"each redirect ends on a page",
		);
		console.log(`redirects that end on a missing page: ${broken.join(" ")}`);
		const map = await (await fetchPath("/sitemap.xml")).text();
		const listed = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)];
		assert.ok(listed.length > 20, `${listed.length} addresses in the sitemap`);
		for (const [, address] of listed) {
			const path = new URL(address).pathname;
			assert.equal((await fetchPath(path)).status, 200, path);
		}
	},

	async missing() {
		assert.equal(await open("/no-such-page"), 404);
		assert.ok((await page.locator("#nf-line").innerText()).trim());
		await page.screenshot({ path: join(shots, "missing.png") });
		assert.equal((await fetchPath("/blog/no-such-post")).status, 404);
		const expected = problems.filter((line) => line.startsWith("404 "));
		assert.deepEqual(expected, [`404 ${site}/no-such-page`]);
		problems.splice(problems.indexOf(expected[0]), 1);
	},
};

for (const [name, flow] of Object.entries(flows)) {
	await flow();
	assert.deepEqual(problems, [], `${name} has no browser error`);
	console.log(`${name}: ok`);
}
await browser.close();
