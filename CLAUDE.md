# VocaSync docs

The text of vocasync.io/docs, one markdown file per page in `articles/`. The site shows the articles of the latest release. **This repo is public, its history included:** nothing internal in a file, a commit message or a pull request.

Read `CONTRIBUTING.md` before you change anything: it has the article format, the figures and the release steps.

## Commands

Use `bun` only, with exact dependency versions.

```sh
bun run check       # articles: format, links, figures, copy rules
bun run lint        # Biome (bun run format fixes)
bun run typecheck
bun run test
bun run bundle      # prints what a release sends
bun run release --dry-run
```

Run the first four before every commit.

## Layout

- `articles/`: the pages. `categories.json`: the menu's categories, in order.
- `docs.config.ts`: the audience, where a release goes, and whether the copy rules run. The scripts hold nothing that is particular to this set of articles.
- `scripts/article.ts` reads one file, `bundle.ts` checks the files together, `check.ts` adds figures, copy rules and the tag, `release.ts` sends the set.
- `scripts/copy-rules.ts`: wordings that must not come back. `copy-exceptions.json`: true sentences they would refuse.

## Rules

- Never type a price, a limit or a count that has a figure.
- Change `updated` when the text of a page changes.
- Conventional commits. A version bump is a commit of its own, and a `v*` tag on it is the release.
- Never print the release secret.
