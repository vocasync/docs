# Contributing

## An article

One page is one file, `articles/<slug>.md`. The path is the page's address: `articles/studio/exports.md` is `vocasync.io/docs/studio/exports`, and `articles/index.md` is the overview at `vocasync.io/docs`. Moving or renaming a file breaks the links to that page, so avoid it.

A file starts with its details, between two `---` lines:

```yaml
---
title: Exports
slug: studio/exports
category: Studio
order: 60
audience: public
updated: 2026-01-31
description: Export a narration as audio, with or without word timings.
keywords: [export, download, audio formats]
search:
  description: Export narration as audio and download subtitles.
  keywords: [export, download]
  sections:
    - heading: Audio formats
      description: The formats an export can have.
      keywords: [mp3, wav]
---
```

| Field | Meaning |
|---|---|
| `title` | The page's heading. |
| `slug` | The file's path without `articles/` and `.md`; `""` for the overview. Lower case letters, digits and hyphens. `staff`, and anything under `staff/`, is kept for other use. |
| `category` | A name from [`categories.json`](categories.json), which lists them in the menu's order. `""` for pages above the first category. |
| `order` | A whole number: the page's place in its category. No two pages in a category share one. |
| `audience` | `public`. |
| `updated` | The day the text last changed, `YYYY-MM-DD`. |
| `description`, `keywords` | What search engines are told about the page. |
| `navTitle` | Optional: the page's name in the menu, if it isn't the title. |
| `metaTitle` | Optional: the browser tab's title, if it isn't the title. |
| `search` | What the docs' own search looks through. `description` and `keywords` are for the page, and each entry in `sections` is for one `##` heading, written as in the page. Use `sections: []` for none. An optional `title` replaces the page's title in the results. |

Every field that isn't marked optional is needed, and no other fields are allowed.

## The text

- **Sections.** The text before the first `##` is the introduction. Each `##` section is shown as a card. Don't use a `#` heading: `title` is the page's heading. No two `##` headings may have the same address (see links to a section, below).
- **Links to another article** are links to its file, with a section if you want one: `[the free tier](../billing.md#the-free-tier)`. They work on GitHub, and the release turns them into addresses on the site.
- **Links to the rest of the site** are full addresses: `https://vocasync.io/pricing`. A full address of a docs page is checked like a link to its file.
- **Links to a section** use the heading in lower case, with a hyphen for everything that isn't a letter from a to z or a digit: "Charges & refunds" is `#charges-refunds`. Only `##` and `###` headings can be linked to.
- **Callouts** are GitHub's alerts: `[!NOTE]`, `[!TIP]`, `[!WARNING]`, and `[!IMPORTANT]` for general information. Write the marker in capitals, alone on the first line; there are no other kinds. A first paragraph that is only bold is the callout's title:

  ```md
  > [!TIP]
  > **Failures cost nothing**
  >
  > Failed work isn't charged.
  ```

- **Terms.** A paragraph that is only bold is a term, and the next paragraph explains it.
- **Cards on the overview.** In `articles/index.md`, a list whose items are `[Title](file.md): description` is shown as cards.
- **No HTML, images or footnotes.** Tags are fine inside code.

## Figures

A figure is a name in double braces, such as `{{area.name}}`: lower case letters, digits and `_`, with at least one dot and no spaces. The site replaces it with the current value. Anything else in double braces, like `{{ color: 'red' }}`, stays as you wrote it.

- Use a figure for every price, limit and count that has one, never the number.
- A figure can be in the text, in code, and in titles, descriptions and keywords, but not in a heading, because the heading's address would change with the value.
- In the details at the top of the file, put quotes around a value that starts with a figure: `title: "{{area.name}} languages"`.
- A figure whose name starts with `table.` stands for a whole table. Put it alone on its line, not indented, with an empty line before and after it. It can't be in a paragraph, a list item, a callout or the details at the top of the file.
- In a table, a cell that starts with bold shows the rest of its text on a smaller second line. Don't put a dash or a colon between them.
- `{{ area.name }}` and `{{Area.name}}` aren't figures. The check warns about them outside code, because the site shows them as they are.

The names and their current values are at [hooks.vocasync.io/docs/figures](https://hooks.vocasync.io/docs/figures).

## Checks

```sh
bun install
bun run check       # the articles
bun run lint        # the scripts, and
bun run typecheck
bun run test
```

`bun run check` checks the format, the links and the figures. It also refuses some wordings that were wrong before: [`scripts/copy-rules.ts`](scripts/copy-rules.ts) says which and why. If the list of figures can't be read, the check warns and carries on, and the release checks them.

The wording rules are strict, so one can refuse a sentence that is true. Change the sentence if you can; otherwise add it to [`copy-exceptions.json`](copy-exceptions.json) with its article and a short reason, copying the entry the check prints. An exception holds for that whole sentence, table row or line of code in that article only, and one that is no longer needed is an error.

## Release

A release publishes every article at once. Merging to `main` publishes nothing.

1. Raise `version` in `package.json` in a commit of its own, `chore: bump to X.Y.Z`. A version is three numbers without leading zeros, and it must be higher than the last one released.
2. Tag that commit and push the tag:

   ```sh
   git tag -a vX.Y.Z -m "vX.Y.Z: summary"
   git push origin vX.Y.Z
   ```

3. The `release` workflow checks that the tag is the version, runs every check, and sends the articles to the site.

The site accepts the whole set or refuses it. If it refuses, the workflow lists each problem with its file and line, and the pages stay as they were. The site makes a few checks of its own, so it can refuse a set that passed here.

- To try a release again, run the workflow at the same tag: `gh workflow run release.yml --ref vX.Y.Z`.
- To go back to an older text, release it as a new version.

`bun run bundle` prints what a release sends, and `bun run release --dry-run` says what would be sent and where. `bun run release` reads the secret from `DOCS_RELEASE_SECRET`; set `DOCS_RELEASE_URL` to send to, and read figures from, another server.
