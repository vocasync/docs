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
  bytesOf,
  DOCS_URL,
  type DocsArticle,
  type DocsConfig,
  figuresIn,
  type Problem,
  readArticle,
} from "./article";

/** This repo's root. */
export const ROOT = join(import.meta.dir, "..");

/** What the site takes in one release. */
const MAX_RELEASE_BYTES = 2 * 1024 * 1024;
const MAX_ARTICLES = 500;

const DOCS = new URL(DOCS_URL);

/** Three numbers without leading zeros. */
const VERSION = /^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/;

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
  for (const { name, file, plain } of listFiles(root, "articles")) {
    if (!plain) {
      const message = "only plain files and folders belong in articles/";
      problems.push({ file, message });
    } else if (name.startsWith(".")) {
      const message =
        "only .md files belong in articles/, and none that are hidden";
      problems.push({ file, message });
    } else if (!name.endsWith(".md")) {
      problems.push({ file, message: "only .md files belong in articles/" });
    } else {
      files.push(readArticle(file, readFileSync(join(root, file), "utf8")));
    }
  }

  for (const file of files) {
    problems.push(
      ...file.problems,
      ...checkPlace(file, files, categories, config),
      ...checkLinks(file, files),
    );
  }
  if (files.length > MAX_ARTICLES) {
    problems.push({
      file: "articles/",
      message: `there are ${files.length} articles, over the limit of ${MAX_ARTICLES}`,
    });
  }
  const sent: DocsRelease = {
    version: "0.0.0",
    commit: "0".repeat(40),
    categories,
    articles: files.map((file) => file.article),
  };
  // A little less than the limit: the real version can be longer.
  if (bytesOf(sent) > MAX_RELEASE_BYTES - 100) {
    problems.push({
      file: "articles/",
      message: "the articles are over 2 MiB together",
    });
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

/** Everything under a folder but the folders, by path; links aren't followed. */
function listFiles(
  root: string,
  folder: string,
): { name: string; file: string; plain: boolean }[] {
  return readdirSync(join(root, folder), { withFileTypes: true })
    .flatMap((entry) => {
      const { name } = entry;
      const file = `${folder}/${name}`;
      if (entry.isDirectory()) return listFiles(root, file);
      return name === ".gitkeep" ? [] : [{ name, file, plain: entry.isFile() }];
    })
    .sort((a, b) => (a.file < b.file ? -1 : 1));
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
  if (typeof version !== "string" || !VERSION.test(version)) {
    throw new Error(
      `package.json: version must be x.y.z, three numbers without leading zeros, not ${JSON.stringify(version)}`,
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
  if (list.some((name) => figuresIn(name).length > 0)) {
    throw new Error("categories.json: a category can't hold a figure");
  }
  return list;
}

/** The article's audience, address, category and order. */
function checkPlace(
  { file, article, fields, orderLine }: ArticleFile,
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

  if (config.audience === "public" && /^staff(\/|$)/.test(article.slug)) {
    problems.push({
      file,
      message:
        "the address staff is kept for other use: name the file differently",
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
      line: orderLine,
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
    if (/^mailto:/i.test(url)) continue;
    let target: ArticleFile | undefined = from;
    let section = url.slice(1);
    if (!url.startsWith("#")) {
      // Parsed, so that another way of writing the same address is checked too.
      const { hostname, pathname, hash } = new URL(url);
      if (hostname !== DOCS.hostname) continue;
      if (!/^\/docs(\/|$)/.test(pathname)) continue;
      // A staff set is released without the public pages, so their links are
      // left unchecked.
      if (from.article.audience === "staff") continue;
      const slug = pathname.slice("/docs/".length);
      target = files.find((file) => file.article.slug === slug);
      section = hash.slice(1);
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
