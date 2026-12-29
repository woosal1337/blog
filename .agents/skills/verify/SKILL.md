---
name: verify
description: Build the chele.bi site as Cloudflare serves it, walk through its main pages in a browser, and check a change in it. Use it before each commit that changes a page, a style, a route, a post, a kit file or a dependency, and each time someone asks if a change works.
---

# Verify a change

This skill says how to start this site and how to walk through each feature.
Tests show that the code does what the tests say. This skill shows that the site works.

## Start

Run these commands from the root of the repository. They need no secret.

1. Install: `bun install --frozen-lockfile`
2. Test data: none. The posts, the episodes and the kits are in the repository.
3. Build the export: `STATIC_EXPORT=1 WORKS_MEDIA_URL=https://works-media.chele.bi bun run build`. It writes `out/`. The build reads the media of the lab from that public address.
4. Serve it in a second terminal: `WRANGLER_SEND_METRICS=false bunx wrangler@4.168.0 dev --ip 127.0.0.1 --port 8791`. Wrangler reads `wrangler.jsonc`, `_headers` and `_redirects`, so the answers are the same as in production.
5. Ready when: the output shows `Ready on http://127.0.0.1:8791`.
6. Stop: press `Ctrl-C` in the second terminal.

Know these facts before you start:

- The export build uses `.next`, also when `NEXT_DIST_DIR` is set. Stop a development server of the same folder first, or build in a worktree.
- The home page reads three repositories from the GitHub API at build time. Without the network, the build uses the list in `data/social.ts`.
- If `bun run typecheck` names a file in `.next/types` or `.next-dev/types` that no longer exists, delete that folder. An older build left it there.
- A new post needs its chrome picture. The build stops and prints the command that makes it. That command needs Blender.

## Walk through the site

The script `walk.mjs` in this folder runs each flow below. It needs Playwright outside the repository, one time for each machine:

```bash
mkdir -p ~/.cache/blog-verify && cd ~/.cache/blog-verify
npm init -y && npm install playwright-core@1.63.0 && npx playwright-core install chromium-headless-shell
```

Then run this command from the root of the repository:

```bash
node .agents/skills/verify/walk.mjs http://127.0.0.1:8791 ~/.cache/blog-verify
```

Each flow prints `<name>: ok`. The first problem stops the script with an exit code of 1.
The screenshots are in `~/.cache/blog-verify/shots/`. Look at them, because the script does not judge the look.
The script blocks each request to another host. Thus some icons on the setup page stay empty. Only the media of the lab may load from its own host.

## Check a change

1. Build and serve the export.
2. Run the walk. Then open each page that the change touches, and look at it on a wide screen and on a phone.
3. Try one thing that must fail. Each flow below names one.
4. Look at one page near the change that must stay the same.
5. Show the evidence: the output of the walk and the screenshots. A sentence that says "it works" is not evidence.
6. Report each step that you did not run, with the reason.

For a change that must not alter the site, build the export before and after it in the same folder, and compare the two copies of `out/`. Three things differ between two builds of the same code: the build ID, `lastBuildDate` in the feed, and the numbers of the React references such as `$L24`.

## Keep this skill current

Do this on the same branch as the change.

- A new capability in `openspec/specs/` gets a flow here with the same name, and a function in `walk.mjs`. The `verify` check fails without the flow.
- A changed behavior changes its flow. The review checks this.
- A removed capability loses its flow.
- A step that failed for a reason outside the change gets the fix here, so the next run does not lose the time again.

## Flows

### visitor-privacy

Open a post and a video.
Check that the pages load no tracker.
Check that the links send no click events.

### pages

1. Open the home page, about, blog, lab, projects, setup, stamps, videos and wall.
2. Each page answers with 200 and has a title and text.
3. Each page fits a phone of 390 px without a horizontal scroll.

Must fail: a page with an element that is wider than the phone stops the walk.

### posts

1. Open `/blog` and click the first post. The post opens.
2. Open each post in the list. Each one has an article and a share picture that loads as an image.
3. Read `/blog/rss.xml`. It has one item for each post in the list.

Must fail: `/blog/no-such-post` answers with 404.

### lab

1. Open `/lab` and click the first work. The work opens with its title.
2. Go to the end of the page. Each picture from the site or from the media host loads. The icon of an outside link stays empty.
3. If the work has parts, click the link to another part. The page moves to that part.
4. Open `/setup`. It shows the machines and the tools.

Must fail: `/lab/no-such-work` answers with 404.

### cards

1. Open each address in `/sitemap.xml`. Each one names a share picture.
2. Each share picture loads as an image that is at least 1200 px wide and smaller than 600 KB. A share picture is on the site or on the media host.

Must fail: a page with no share picture stops the walk.

### contour

1. Open `/blog/contour` and go to the name field.
2. Type a name. The chrome mark appears, then the "Download PNG" button works.
3. Download the SVG and the PNG. The file names start with the name.

Must fail: a name of only spaces draws no mark, and the page says "your mark appears here".

### videos

1. Open `/videos` and click an episode. The page shows a picture and no player.
2. Click the play button. The player of `youtube-nocookie.com` loads into the page. The walk blocks the video itself.
3. Open a kit file of the episode. The page shows the source with its comments.

Must fail: before the click on play, the page holds no `iframe`.

### wall

1. Open the home page and click a person on the wall of fame.
2. The page of the person opens with the name as its title.

Must fail: `/wall/no-such-person` answers with 404. Check it with `curl -o /dev/null -w '%{http_code}' http://127.0.0.1:8791/wall/no-such-person`.

### cursor

1. Move the mouse on the home page. The chrome cursor appears.
2. Ask the system for reduced motion. The chrome cursor goes away.

Must fail: with reduced motion, the page holds no chrome cursor.

### addresses

1. Request each old address in `public/_redirects`. Each one answers with its status and its new address. The old address of a picture leads to the media host, and the picture answers there.
2. Request each address in `/sitemap.xml`. Each one answers with 200.

Must fail: a redirect to a page that does not exist stops the walk.
Three old addresses of the first kit are an exception today. They lead to `kit/ste-writing/`, which has the name `kit/asd-ste100/` now. The walk prints them.

### missing

1. Open `/no-such-page`.
2. It answers with 404 and shows the chrome mark with one line of text.

Must fail: this flow is the failing case of the whole site.
