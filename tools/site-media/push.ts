import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.join(__dirname, "..", "..");
const LIST = path.join(ROOT, "data", "site-media.json");
const REDIRECTS = path.join(ROOT, "public", "_redirects");
const HOST = "https://works-media.chele.bi";
const START = "# Site media. tools/site-media/push.ts writes these lines.";
const END = "# End of site media.";
const ADDRESS =
	/^[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*\.(png|jpe?g|webp|avif|gif|svg|ico|mp4|webm)$/;

const replace = process.argv.includes("--replace");
const args = process.argv.slice(2).filter((arg) => arg !== "--replace");
if (args.length === 0 || args.length % 2) {
	console.error(
		"Usage: bun tools/site-media/push.ts [--replace] <address> <file> [<address> <file>]...",
	);
	process.exit(1);
}

const list: string[] = JSON.parse(fs.readFileSync(LIST, "utf8"));
const stage = fs.mkdtempSync(path.join(os.tmpdir(), "site-media-"));
const added: string[] = [];
try {
	for (let i = 0; i < args.length; i += 2) {
		const [address, file] = [args[i], args[i + 1]];
		if (!ADDRESS.test(address)) {
			throw new Error(`${address} is not a valid address of a picture.`);
		}
		if (list.includes(address) && !replace) {
			throw new Error(`${address} exists. Give --replace to replace it.`);
		}
		const target = path.join(stage, address);
		fs.mkdirSync(path.dirname(target), { recursive: true });
		fs.copyFileSync(file, target);
		added.push(address);
	}

	const copy = (bucket: string, ...flags: string[]) =>
		execFileSync("rclone", ["copy", stage, `r2:${bucket}/site`, ...flags], {
			stdio: "inherit",
		});
	copy(
		"works-originals",
		"--backup-dir",
		`r2:works-originals/replaced/${new Date().toISOString().replaceAll(":", "-")}`,
	);
	copy("works-media", "--header-upload", "Cache-Control: public, max-age=3600");

	const files = [...new Set([...list, ...added])].sort((a, b) =>
		a.localeCompare(b),
	);
	fs.writeFileSync(LIST, JSON.stringify(files, null, "\t"));
	execFileSync("bunx", ["biome", "format", "--write", LIST], {
		stdio: "ignore",
	});

	const lines = fs.readFileSync(REDIRECTS, "utf8").split("\n");
	const from = lines.indexOf(START);
	const to = lines.indexOf(END);
	if (from !== -1 && to !== -1) lines.splice(from, to - from + 1);
	const block = [
		START,
		...files.map((file) => `/${file} ${HOST}/site/${file} 308`),
		END,
	];
	lines.splice(lines[0]?.startsWith("#") ? 1 : 0, 0, ...block);
	fs.writeFileSync(REDIRECTS, lines.join("\n"));
	console.log(`${added.length} uploaded, ${files.length} in the list.`);
} finally {
	fs.rmSync(stage, { recursive: true });
}
