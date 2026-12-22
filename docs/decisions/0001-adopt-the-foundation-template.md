# 0001: Adopt the foundation template

Date: 2026-12-22

## Context

A push to `main` deploys this site to the public. Before this change, the only gate was the build. The site already used Biome, and `next lint` ran nothing, because ESLint is not installed.

## Decision

Take the workflow, the checks and the hooks of the [foundation template](https://github.com/woosal1337/foundation), and keep the tools of the site.

- Biome stays the formatter and the linter.
- `knip.json` names the older components that no page uses as entries: the ASCII set, `contribution-graph`, `github-stars`, `polaroid`, `setup-terrain`, `cta-link`, `theme-switcher`, `carousel`, `dialog` and the two hooks. `number-ticker` and `button` stay because `github-stars` and `carousel` import them. The README keeps the ASCII set on purpose, and the earlier agent guidance kept the contribution graph, the stars, the ticker and the polaroids.
- `videos/` and `public/embed/` stay outside the comment, Markdown and unused-code checks. They are published content and a generated bundle. The kit keeps its own tests, which now also run in the gate.
- The reasons from the removed comments are in [the implementation notes](../implementation-notes.md).
- The commit rules start after commit `6fc3adaf656d`.

## Alternatives

- **Delete the unused components now.** Tailwind reads their class names, so the built CSS would change. That is a change of its own.
- **Move to ESLint and Prettier, as the web stack says.** Biome already does both jobs here.
- **Run the static export in the gate.** Next.js always builds an export in `.next`, and that breaks a running development server in the same folder.

## Consequences

- A commit, the end of an agent's turn, and a pull request each run every gate.
- A new unused file, export or dependency fails.
- The deploy workflow does not wait for the `checks` job. The branch ruleset must require the job on `main`.
