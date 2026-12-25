/**
 * `bun run check`: every check this repo can make before a release. With
 * `--tag vX.Y.Z` it also checks that the tag is the version in package.json.
 */
import { join } from "node:path";
import { parseArgs } from "node:util";
import { config as repoConfig } from "../docs.config";
import {
  type ArticleFile,
  type DocsConfig,
  figuresIn,
  formatProblem,
  type Problem,
} from "./article";
import { loadArticles, ROOT, readVersion } from "./bundle";

export type CheckResult = {
  articles: number;
  errors: string[];
  warnings: string[];
};

export async function check(
  root: string,
  config: DocsConfig = repoConfig,
  options: {
    /** Where the figures are read from; `config.siteUrl` by default. */
    server?: string;
    tag?: string;
  } = {},
): Promise<CheckResult> {
  const { files, problems } = loadArticles(root, config);
  const errors = problems.map(formatProblem);
  const warnings = files.flatMap((file) => file.warnings.map(formatProblem));

  try {
    const version = readVersion(root);
    if (options.tag !== undefined && options.tag !== `v${version}`) {
      errors.push(
        `the tag is ${options.tag || "empty"}, but package.json's version makes it v${version}`,
      );
    }
  } catch (error) {
    errors.push(messageOf(error));
  }

  const figures = await checkFigures(files, options.server ?? config.siteUrl);
  errors.push(...figures.errors.map(formatProblem));
  if (figures.warning) warnings.push(figures.warning);

  if (config.copyRules) {
    // Loaded only when it is wanted: a repo without copy rules has no such file.
    const rules: { checkCopy: (files: ArticleFile[]) => Problem[] } =
      await import(join(import.meta.dir, "copy-rules.ts"));
    errors.push(...rules.checkCopy(files).map(formatProblem));
  }

  return { articles: files.length, errors, warnings };
}

/** Checks each `{{figure}}` against the list the server fills them in from. */
async function checkFigures(
  files: ArticleFile[],
  server: string,
): Promise<{ errors: Problem[]; warning?: string }> {
  const uses = files.flatMap(figuresOf);
  if (uses.length === 0) return { errors: [] };

  let known: Set<string>;
  try {
    known = await fetchFigures(server);
  } catch (error) {
    const names = [...new Set(uses.map(({ name }) => name))].sort();
    return {
      errors: [],
      warning: `${count(names.length, "figure")} not checked, because the list couldn't be read (${messageOf(error)}): ${names.join(", ")}`,
    };
  }
  return {
    errors: uses
      .filter(({ name }) => !known.has(name))
      .map(({ name, file, line }) => ({
        file,
        line,
        message: `{{${name}}} isn't a figure`,
      })),
  };
}

function figuresOf({ file, fields, source, bodyLine }: ArticleFile) {
  const uses: { name: string; file: string; line: number }[] = [];
  const read = (text: string, line: number) => {
    for (const name of figuresIn(text)) {
      uses.push({ name, file, line });
    }
  };
  for (const { text, line } of fields) read(text, line);
  for (const [index, line] of source.split("\n").entries()) {
    read(line, bodyLine + index);
  }
  return uses;
}

/** The names of the figures the server knows; throws if it can't be read. */
async function fetchFigures(server: string): Promise<Set<string>> {
  const url = `${server.replace(/\/+$/, "")}/docs/figures`;
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  const figures: unknown = await response.json().catch(() => undefined);
  if (!isFigures(figures)) {
    throw new Error(`${url} didn't answer with a list of figures`);
  }
  return new Set(Object.keys(figures));
}

function isFigures(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((text) => typeof text === "string")
  );
}

/** `1 article`, `2 articles`. */
export function count(number: number, noun: string): string {
  return `${number} ${noun}${number === 1 ? "" : "s"}`;
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({ options: { tag: { type: "string" } } });
    const { articles, errors, warnings } = await check(ROOT, repoConfig, {
      server: process.env.DOCS_RELEASE_URL || undefined,
      tag: values.tag,
    });
    for (const warning of warnings) console.warn(`warning: ${warning}`);
    for (const error of errors) console.error(error);
    console.log(
      errors.length > 0
        ? `${count(errors.length, "problem")} in ${count(articles, "article")}`
        : `${count(articles, "article")}, no problems`,
    );
    if (errors.length > 0) process.exit(1);
  } catch (error) {
    console.error(messageOf(error));
    process.exit(1);
  }
}
