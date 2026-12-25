/**
 * Reads every article and checks what takes more than one of them: links,
 * categories and order. `bun run bundle > file` prints what a release sends.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { config as repoConfig } from "../docs.config";
import {
  ArticleError,
  type ArticleFile,
  DOCS_URL,
  type DocsArticle,
  type DocsConfig,
  type Problem,
  readArticle,
} from "./article";

/** This repo's root. */
export const ROOT = join(import.meta.dir, "..");

/** What a release sends. */
export type DocsRelease = {
  version: string;
  commit: string;
  categories: string[];
  articles: DocsArticle[];
};

export type ArticleSet = {
  categories: string[];
  files: ArticleFile[];
  /** Every problem, by file and line. */
  problems: Problem[];
};

/** Every article under `root`, with the problems found in them. */
export function loadArticles(root: string, config: DocsConfig): ArticleSet {
  const categories = readCategories(root);
  const problems: Problem[] = [];
  const files: ArticleFile[] = [];
  const names = readdirSync(join(root, "articles"), {
    recursive: true,
    withFileTypes: true,
  })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .map((entry) => join(entry.parentPath, entry.name).slice(root.length + 1))
    .sort();
  for (const file of names) {
    if (!file.endsWith(".md")) {
      problems.push({ file, message: "only .md files belong in articles/" });
      continue;
    }
    files.push(readArticle(file, readFileSync(join(root, file), "utf8")));
  }

  for (const file of files) {
    problems.push(
      ...file.problems,
      ...checkPlace(file, files, categories, config),
      ...checkLinks(file, files),
    );
  }
  problems.sort((a, b) =>
    a.file === b.file
      ? (a.line ?? 0) - (b.line ?? 0)
      : a.file < b.file
        ? -1
        : 1,
  );
  return { categories, files, problems };
}

/** The release of `root`; throws an `ArticleError` that lists every problem. */
export function bundle(
  root: string,
  config: DocsConfig = repoConfig,
): DocsRelease {
  return toRelease(root, loadArticles(root, config));
}

/** The release of a set that has been read; throws if it has problems. */
export function toRelease(root: string, set: ArticleSet): DocsRelease {
  if (set.problems.length > 0) throw new ArticleError(set.problems);
  return {
    version: readVersion(root),
    commit: readCommit(root),
    categories: set.categories,
    articles: set.files.map((file) => file.article),
  };
}

export function readVersion(root: string): string {
  const { version } = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  );
  if (typeof version !== "string" || !/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(
      `package.json: version must be x.y.z in numbers, not ${JSON.stringify(version)}`,
    );
  }
  return version;
}

function readCommit(root: string): string {
  const run = Bun.spawnSync(["git", "rev-parse", "HEAD"], {
    cwd: root,
    stderr: "pipe",
  });
  if (!run.success) {
    throw new Error(`git can't name the commit: ${run.stderr}`);
  }
  return run.stdout.toString().trim();
}

function readCategories(root: string): string[] {
  const list: unknown = JSON.parse(
    readFileSync(join(root, "categories.json"), "utf8"),
  );
  if (
    !Array.isArray(list) ||
    list.some((name) => typeof name !== "string") ||
    new Set(list).size !== list.length
  ) {
    throw new Error("categories.json must be a list of different names");
  }
  return list;
}

/** The article's audience, category and order. */
function checkPlace(
  { file, article, fields }: ArticleFile,
  files: ArticleFile[],
  categories: string[],
  config: DocsConfig,
): Problem[] {
  const problems: Problem[] = [];
  const { audience, category, order } = article;
  if (
    (audience === "public" || audience === "staff") &&
    audience !== config.audience
  ) {
    problems.push({
      file,
      message: `audience is "${audience}", but this repo's articles are "${config.audience}"`,
    });
  }

  const field = fields.find(({ name }) => name === "category");
  if (!field) return problems;
  if (!categories.includes(category)) {
    problems.push({
      file,
      line: field.line,
      message: `category "${category}" isn't in categories.json`,
    });
    return problems;
  }
  const first = files.find(
    (other) =>
      other.article.category === category && other.article.order === order,
  );
  if (first && first.file !== file && Number.isInteger(order)) {
    problems.push({
      file,
      line: field.line,
      message: `order ${order} is already used in this category by ${first.file}`,
    });
  }
  return problems;
}

/** Links to articles and sections that don't exist. */
function checkLinks(from: ArticleFile, files: ArticleFile[]): Problem[] {
  const problems: Problem[] = [];
  for (const { written, url, line } of from.links) {
    const report = (message: string) =>
      problems.push({
        file: from.file,
        line,
        message: `the link ${written} ${message}`,
      });
    const [page = "", ...rest] = url.split("#");
    const section = rest.join("#");
    let target: ArticleFile | undefined = from;
    if (page !== "") {
      if (page !== DOCS_URL && !page.startsWith(`${DOCS_URL}/`)) continue;
      // The public docs aren't in a staff repo, so it can't check these.
      if (from.article.audience === "staff") continue;
      const slug = page.slice(DOCS_URL.length + 1);
      target = files.find((file) => file.article.slug === slug);
    }
    if (!target) {
      report("leads to no article");
    } else if (
      section !== "" &&
      // The site gives only these headings an address.
      !target.headings.some(
        ({ anchor, depth }) =>
          anchor === section && (depth === 2 || depth === 3),
      )
    ) {
      report(
        `leads to no section: ${target.file} has no heading for #${section}`,
      );
    }
  }
  return problems;
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(bundle(ROOT), null, 2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
