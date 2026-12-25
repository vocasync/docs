# VocaSync docs

The text of the documentation at [vocasync.io/docs](https://vocasync.io/docs). Each page is one markdown file in [`articles/`](articles), and the site shows the files as they were at the latest release.

## Suggest a change

- **A mistake or something missing:** open an issue, and say which page it is on.
- **A better wording:** open the page's file, press the pencil to edit it, and propose the change as a pull request. Every docs page on the site also has an "Edit on GitHub" link to its file.

For anything about your own account or a project, write to support@vocasync.io instead: issues here are public.

## Figures

Prices, limits and counts aren't typed into the text. They are written as a name in double braces, `{{area.name}}`, and the site fills in the current value when someone opens the page. So a page here shows the name where the site shows a number. If a value on the site is wrong, open an issue: it can't be corrected in the text.

## Checks

With [Bun](https://bun.sh) installed:

```sh
bun install
bun run check
```

`bun run check` lists every problem with its file and line. The same check runs on each pull request.

[CONTRIBUTING.md](CONTRIBUTING.md) describes the article format and how a release is made.
