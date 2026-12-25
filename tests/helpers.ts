import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { stringify } from "yaml";
import type { DocsConfig } from "../scripts/article";

export const publicConfig: DocsConfig = {
  audience: "public",
  endpoint: "/docs/release",
  secretEnv: "TEST_RELEASE_SECRET",
  siteUrl: "http://127.0.0.1:1",
  copyRules: false,
};

export const staffConfig: DocsConfig = {
  ...publicConfig,
  audience: "staff",
  endpoint: "/other/release",
};

/** An article's source: valid frontmatter with `fields` laid over it, then `body`. */
export function page(
  slug: string,
  body = "Intro.\n",
  fields: Record<string, unknown> = {},
): string {
  const all = {
    title: "A page",
    slug,
    category: "Services",
    order: 10,
    audience: "public",
    updated: "2026-12-24",
    description: "What the page is about.",
    keywords: ["page"],
    search: { description: "Find the page.", keywords: ["find"], sections: [] },
    ...fields,
  };
  const kept = Object.fromEntries(
    Object.entries(all).filter(([, value]) => value !== undefined),
  );
  return `---\n${stringify(kept)}---\n\n${body}`;
}

/** The line of `source` that holds `text`. */
export function lineWith(source: string, text: string): number {
  const index = source.split("\n").findIndex((line) => line.includes(text));
  if (index < 0) throw new Error(`no line holds ${text}`);
  return index + 1;
}

const made: string[] = [];

/** A docs repo in a temporary folder, committed, with these files under `articles/`. */
export function repo(
  articles: Record<string, string>,
  options: { categories?: string[]; version?: string } = {},
): string {
  const root = mkdtempSync(join(tmpdir(), "docs-test-"));
  made.push(root);
  const files: Record<string, string> = {
    "package.json": JSON.stringify({ version: options.version ?? "1.2.3" }),
    "categories.json": JSON.stringify(
      options.categories ?? ["", "Services", "Studio"],
    ),
    "articles/.gitkeep": "",
  };
  for (const [name, source] of Object.entries(articles)) {
    files[`articles/${name}`] = source;
  }
  for (const [name, source] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), source);
  }
  const git = (...args: string[]) => {
    const run = Bun.spawnSync(
      [
        "git",
        "-c",
        "user.name=test",
        "-c",
        "user.email=test@example.com",
        "-c",
        "commit.gpgsign=false",
        ...args,
      ],
      { cwd: root, stderr: "pipe" },
    );
    if (!run.success) throw new Error(run.stderr.toString());
  };
  git("init", "-q");
  git("add", "-A");
  git("commit", "-q", "-m", "test");
  return root;
}

export function removeRepos(): void {
  for (const root of made.splice(0)) rmSync(root, { recursive: true });
}
