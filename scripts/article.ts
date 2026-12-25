/**
 * Reads one article: the frontmatter between two `---` lines, then markdown.
 * CONTRIBUTING.md describes the format. Checks that need the other articles
 * are in bundle.ts.
 */
import { posix } from "node:path";
import type { Definition, Link, Root } from "mdast";
import type {
  CompileContext,
  Extension,
  Token,
} from "mdast-util-from-markdown";
import { toString as plainText } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { type Processor, unified } from "unified";
import { visit } from "unist-util-visit";
import {
  isMap,
  isScalar,
  isSeq,
  LineCounter,
  type Node,
  parseDocument,
  type YAMLMap,
} from "yaml";

/** What `docs.config.ts` holds. */
export type DocsConfig = {
  /** The audience every article in this repo must have. */
  audience: "public" | "staff";
  /** The path a release is sent to. */
  endpoint: string;
  /** The environment variable that holds the release secret. */
  secretEnv: string;
  /** The server that takes releases and lists the figures. */
  siteUrl: string;
  /** Whether `check` applies the rules in `scripts/copy-rules.ts`. */
  copyRules: boolean;
};

export type SearchEntry = {
  title?: string;
  description: string;
  keywords: string[];
  sections: { heading: string; description: string; keywords: string[] }[];
};

/** One article as a release sends it. */
export type DocsArticle = {
  slug: string;
  title: string;
  navTitle?: string;
  metaTitle?: string;
  category: string;
  order: number;
  audience: "public" | "staff";
  updated: string;
  description: string;
  keywords: string[];
  search: SearchEntry;
  body: string;
};

export type Problem = { file: string; line?: number; message: string };

/** A piece of frontmatter text and where it is, e.g. `search.keywords.0`. */
export type Field = { name: string; text: string; line: number };

/** An article with what the checks need to know about its source. */
export type ArticleFile = {
  /** The path in this repo, e.g. `articles/studio/narration.md`. */
  file: string;
  /** Complete only when `problems` is empty. */
  article: DocsArticle;
  problems: Problem[];
  /** What looks like a mistake, but may be meant. */
  warnings: Problem[];
  fields: Field[];
  /** The line of the file `order` is on. */
  orderLine?: number;
  /** The body as written, before its links were made absolute. */
  source: string;
  /** The line of the file the body starts on. */
  bodyLine: number;
  tree: Root;
  headings: { text: string; anchor: string; depth: number; line: number }[];
  links: { written: string; url: string; line: number }[];
};

export const DOCS_URL = "https://vocasync.io/docs";

/** A value the site fills in, e.g. `{{free.synthesis_chars}}`. */
export const FIGURE = /\{\{([a-z0-9_]+(?:\.[a-z0-9_]+)+)\}\}/g;

/** A figure that opens its line, or its quote or list item, before `. ` or `) `. */
const LIST_FIGURE =
  /^(?:\s|>|[-*+]\s|\d+[.)]\s)*(\{\{[a-z0-9_.]+\}\})[.)](?:\s|$)/;

/** Double braces around something that was probably meant as a figure. */
const NEARLY_FIGURE = /\{\{\s*[\w.-]+\s*\}\}/g;

/** The callouts the site has; the marker is alone on its line. */
const CALLOUT = /^\[!(NOTE|TIP|WARNING|IMPORTANT)\][ \t]*$/;

/** What the site can store for one article, as JSON. */
const MAX_ARTICLE_BYTES = 500_000;

const SLUG = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/;

const ARTICLE_FIELDS = [
  "title",
  "slug",
  "category",
  "order",
  "audience",
  "updated",
  "description",
  "keywords",
  "navTitle",
  "metaTitle",
  "search",
];
const SEARCH_FIELDS = ["title", "description", "keywords", "sections"];
const SECTION_FIELDS = ["heading", "description", "keywords"];

/** The `#id` the site gives a heading. */
export function anchor(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function formatProblem({ file, line, message }: Problem): string {
  return `${file}${line === undefined ? "" : `:${line}`}: ${message}`;
}

/** The size of a value once it is sent. */
export function bytesOf(value: unknown): number {
  return Buffer.byteLength(JSON.stringify(value));
}

/** The names of the figures in a text, in order. */
export function figuresIn(text: string): string[] {
  return [...text.matchAll(FIGURE)].map(([, name = ""]) => name);
}

/** A `table.*` figure stands for a whole table, not for a piece of text. */
function isTable(figure: string): boolean {
  return figure.startsWith("table.");
}

/** Thrown with every problem found, one string each. */
export class ArticleError extends Error {
  readonly problems: string[];

  constructor(problems: Problem[]) {
    const lines = problems.map(formatProblem);
    super(lines.join("\n"));
    this.name = "ArticleError";
    this.problems = lines;
  }
}

/** The article in a file; throws an `ArticleError` that lists every problem. */
export function parseArticle(path: string, source: string): DocsArticle {
  const { article, problems } = readArticle(path, source);
  if (problems.length > 0) throw new ArticleError(problems);
  return article;
}

/** `parseArticle` without the throw, and with what the other checks need. */
export function readArticle(path: string, source: string): ArticleFile {
  const file = repoPath(path);
  const slug = slugOf(file);
  const problems: Problem[] = [];
  const warnings: Problem[] = [];
  const report = (message: string, line?: number) =>
    problems.push({ file, line, message });
  const warn = (text: string, line: number) => {
    for (const [index, one] of text.split("\n").entries()) {
      for (const [name] of one.matchAll(NEARLY_FIGURE)) {
        if (figuresIn(name).length > 0) continue;
        const message = `${name} isn't written as a figure, so the site shows it as it is`;
        warnings.push({ file, line: line + index, message });
      }
    }
  };

  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const front = /^---[ \t]*\n([\s\S]*?\n)---[ \t]*(?:\n|$)/.exec(text);
  const rest = text.slice(front?.[0].length ?? 0);
  // The body starts at its first line with something on it.
  const blank = /^(?:[ \t]*\n)*/.exec(rest)?.[0] ?? "";
  const body = `${rest.slice(blank.length).trimEnd()}\n`;
  const bodyLine = lineAt(text, text.length - rest.length + blank.length);

  if (slug !== "" && !SLUG.test(slug)) {
    report(
      "the file's path is the page's address: use lower case letters, digits and hyphens only",
    );
  }

  const fields: Field[] = [];
  let details = {} as Details;
  let orderLine: number | undefined;
  if (front?.[1] === undefined) {
    report("the file must start with frontmatter between two --- lines", 1);
  } else {
    ({ details, orderLine } = readFrontmatter(front[1], slug, fields, report));
  }
  for (const field of fields) warn(field.text, field.line);

  const markdown = readBody(
    body,
    file,
    details.audience,
    (message, offset) => report(message, bodyLine + lineAt(body, offset) - 1),
    bodyLine,
  );

  if (body.trim() === "") report("the article has no text");
  checkFigurePlaces(body, bodyLine, fields, report);
  visit(markdown.tree, "text", (node) => {
    warn(node.value, bodyLine + (node.position?.start.line ?? 1) - 1);
  });

  const sections = new Set(
    markdown.headings.filter((h) => h.depth === 2).map((h) => h.anchor),
  );
  for (const { name, text: heading, line } of fields) {
    if (!/^search\.sections\.\d+\.heading$/.test(name)) continue;
    if (figuresIn(heading).length > 0) {
      report(`${name}: a heading can't hold a figure`, line);
      continue;
    }
    if (sections.has(anchor(heading))) continue;
    report(
      `search.sections names "${heading}", which isn't a ## heading in the page`,
      line,
    );
  }

  const article = { ...details, slug, body: markdown.body };
  if (bytesOf(article) > MAX_ARTICLE_BYTES) {
    report("the article is over 500 KB");
  }

  problems.sort((a, b) => (a.line ?? 0) - (b.line ?? 0));
  return {
    file,
    article,
    problems,
    warnings,
    fields,
    orderLine,
    source: body,
    bodyLine,
    tree: markdown.tree,
    headings: markdown.headings,
    links: markdown.links,
  };
}

/**
 * A figure that is a table must be alone between empty lines of the body, and
 * one that is a number must not turn its line into a numbered list.
 */
function checkFigurePlaces(
  body: string,
  bodyLine: number,
  fields: Field[],
  report: (message: string, line?: number) => void,
): void {
  for (const { name, text, line } of fields) {
    for (const figure of figuresIn(text).filter(isTable)) {
      report(
        `${name}: {{${figure}}} is a whole table, so it can only stand in the text`,
        line,
      );
    }
  }
  const lines = body.split("\n");
  const empty = (index: number) => (lines[index] ?? "").trim() === "";
  for (const [index, text] of lines.entries()) {
    for (const figure of figuresIn(text).filter(isTable)) {
      const alone = text === `{{${figure}}}`;
      if (alone && empty(index - 1) && empty(index + 1)) continue;
      report(
        `{{${figure}}} is a whole table: put it alone on a line, with an empty line before and after`,
        bodyLine + index,
      );
    }
    const [, first] = LIST_FIGURE.exec(text) ?? [];
    if (first) {
      report(
        `${first} starts the line and a . or ) follows it, which makes a numbered list: put a word before it`,
        bodyLine + index,
      );
    }
  }
}

/** `articles/...` from a relative or an absolute path. */
function repoPath(path: string): string {
  const normal = path.replaceAll("\\", "/");
  if (normal.startsWith("articles/")) return normal;
  const start = normal.lastIndexOf("/articles/");
  return start < 0 ? `articles/${normal}` : normal.slice(start + 1);
}

/** The page address a file has: `""` for `articles/index.md`. */
function slugOf(file: string): string {
  const slug = file.replace(/^articles\//, "").replace(/\.md$/, "");
  return slug === "index" ? "" : slug;
}

function lineAt(text: string, offset: number): number {
  return text.slice(0, offset).split("\n").length;
}

type Details = Omit<DocsArticle, "body">;

/** Reads the frontmatter, reporting problems with their line in the file. */
function readFrontmatter(
  yaml: string,
  slug: string,
  fields: Field[],
  report: (message: string, line?: number) => void,
): { details: Details; orderLine?: number } {
  const empty = { details: {} as Details };
  const lines = new LineCounter();
  const document = parseDocument(yaml, {
    lineCounter: lines,
    prettyErrors: false,
  });
  // The first line of the file is the opening ---.
  const at = (offset: number) => lines.linePos(offset).line + 1;
  if (document.errors.length > 0) {
    for (const error of document.errors) {
      report(
        `the frontmatter can't be read: ${error.message}`,
        at(error.pos[0]),
      );
    }
    return empty;
  }
  const root = document.contents;
  if (!isMap(root)) {
    report("the frontmatter must be a list of fields, one `name: value` each");
    return empty;
  }

  /** A field's node and full name; reports a required one that is missing. */
  const find = (
    map: YAMLMap,
    prefix: string,
    key: string,
    optional = false,
  ) => {
    const node = map.get(key, true) as Node | undefined;
    const name = `${prefix}${key}`;
    if (!node && !optional) report(`${name} is missing`, lineOfNested(map));
    return node ? { node, name, line: at(node.range?.[0] ?? 0) } : undefined;
  };
  const lineOfNested = (map: YAMLMap) =>
    map === root ? undefined : at(map.range?.[0] ?? 0);

  const onlyKnown = (map: YAMLMap, prefix: string, known: string[]) => {
    for (const { key } of map.items) {
      const name = isScalar(key) ? String(key.value) : "a list or a map";
      if (known.includes(name)) continue;
      report(
        `${prefix}${name} isn't a field of an article`,
        at((key as Node).range?.[0] ?? 0),
      );
    }
  };

  const textOf = (
    found: ReturnType<typeof find>,
    canBeEmpty = false,
  ): string | undefined => {
    if (!found) return undefined;
    const { node, name, line } = found;
    if (!isScalar(node) || typeof node.value !== "string") {
      const hint = isMap(node)
        ? " (put quotes around a value that starts with {{)"
        : "";
      report(`${name} must be text${hint}`, line);
      return undefined;
    }
    if (!canBeEmpty && node.value.trim() === "") {
      report(`${name} is empty`, line);
      return undefined;
    }
    fields.push({ name, text: node.value, line });
    return node.value;
  };

  const itemsOf = (found: ReturnType<typeof find>) => {
    if (!found) return [];
    if (!isSeq(found.node)) {
      report(`${found.name} must be a list`, found.line);
      return [];
    }
    return found.node.items.map((item, index) => ({
      node: item as Node,
      name: `${found.name}.${index}`,
      line: at((item as Node).range?.[0] ?? 0),
    }));
  };
  const textsOf = (found: ReturnType<typeof find>) =>
    itemsOf(found).map((item) => textOf(item) ?? "");

  onlyKnown(root, "", ARTICLE_FIELDS);

  const title = textOf(find(root, "", "title")) ?? "";
  const navTitle = textOf(find(root, "", "navTitle", true));
  const metaTitle = textOf(find(root, "", "metaTitle", true));

  const slugField = find(root, "", "slug");
  const written = textOf(slugField, true);
  if (written !== undefined && written !== slug) {
    report(
      `slug is "${written}", but the file's path makes it "${slug}"`,
      slugField?.line,
    );
  }

  const category = textOf(find(root, "", "category"), true) ?? "";

  const order = find(root, "", "order");
  const orderValue = isScalar(order?.node) ? order.node.value : undefined;
  if (order && !Number.isInteger(orderValue)) {
    report("order must be a whole number", order.line);
  }

  const audienceField = find(root, "", "audience");
  const audience = isScalar(audienceField?.node)
    ? audienceField.node.value
    : undefined;
  if (audienceField && audience !== "public" && audience !== "staff") {
    report('audience must be "public" or "staff"', audienceField.line);
  }

  const updated = find(root, "", "updated");
  const updatedValue = isScalar(updated?.node) ? updated.node.value : undefined;
  if (updated && !isDate(updatedValue)) {
    report("updated must be a date like 2026-01-31", updated.line);
  }

  const description = textOf(find(root, "", "description")) ?? "";
  const keywords = textsOf(find(root, "", "keywords"));

  const search: SearchEntry = { description: "", keywords: [], sections: [] };
  const searchField = find(root, "", "search");
  if (searchField && !isMap(searchField.node)) {
    report(
      "search must hold description, keywords and sections",
      searchField.line,
    );
  } else if (searchField && isMap(searchField.node)) {
    const map = searchField.node;
    onlyKnown(map, "search.", SEARCH_FIELDS);
    const searchTitle = textOf(find(map, "search.", "title", true));
    if (searchTitle !== undefined) search.title = searchTitle;
    search.description = textOf(find(map, "search.", "description")) ?? "";
    search.keywords = textsOf(find(map, "search.", "keywords"));
    for (const item of itemsOf(find(map, "search.", "sections"))) {
      if (!isMap(item.node)) {
        report(
          `${item.name} must hold heading, description and keywords`,
          item.line,
        );
        continue;
      }
      const prefix = `${item.name}.`;
      onlyKnown(item.node, prefix, SECTION_FIELDS);
      search.sections.push({
        heading: textOf(find(item.node, prefix, "heading")) ?? "",
        description: textOf(find(item.node, prefix, "description")) ?? "",
        keywords: textsOf(find(item.node, prefix, "keywords")),
      });
    }
  }

  const details: Details = {
    slug,
    title,
    ...(navTitle === undefined ? {} : { navTitle }),
    ...(metaTitle === undefined ? {} : { metaTitle }),
    category,
    order: orderValue as number,
    audience: audience as DocsArticle["audience"],
    updated: updatedValue as string,
    description,
    keywords,
    search,
  };
  return { details, orderLine: order?.line };
}

/** A real day written `YYYY-MM-DD`. */
function isDate(value: unknown): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

type Range = { start: number; end: number };

/**
 * Parses markdown the way the site does (GitHub's flavour), and notes where
 * each link's address is in the text, which the tree itself doesn't say.
 */
function parseMarkdown(body: string) {
  const addresses = new Map<unknown, Range>();
  function note(this: CompileContext, token: Token) {
    addresses.set(this.stack.at(-1), {
      start: token.start.offset,
      end: token.end.offset,
    });
  }
  const extension: Extension = {
    enter: { resourceDestination: note, definitionDestination: note },
  };
  function noteAddresses(this: Processor) {
    const data = this.data();
    data.fromMarkdownExtensions ??= [];
    data.fromMarkdownExtensions.push(extension);
  }
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(noteAddresses)
    .parse(body) as Root;
  return { tree, addresses };
}

/** Reads the body and makes its links to other articles absolute. */
function readBody(
  body: string,
  file: string,
  audience: DocsArticle["audience"] | undefined,
  report: (message: string, offset: number) => void,
  bodyLine: number,
): Pick<ArticleFile, "tree" | "headings" | "links"> & { body: string } {
  const { tree, addresses } = parseMarkdown(body);
  const headings: ArticleFile["headings"] = [];
  const links: ArticleFile["links"] = [];
  const edits: (Range & { url: string })[] = [];

  visit(tree, (node) => {
    const start = node.position?.start.offset ?? 0;
    const end = node.position?.end.offset ?? start;
    const line = bodyLine + (node.position?.start.line ?? 1) - 1;
    switch (node.type) {
      case "html":
        report(`raw HTML isn't allowed: ${firstLine(node.value)}`, start);
        break;
      case "image":
      case "imageReference":
        report("images aren't shown on the site: remove this one", start);
        break;
      case "footnoteDefinition":
      case "footnoteReference":
        report("footnotes aren't shown on the site: remove this one", start);
        break;
      case "heading": {
        if (!body.startsWith("#", start)) {
          report("write the heading as ## on one line, not underlined", start);
        }
        const text = plainText(node);
        const id = anchor(text);
        if (node.depth === 1) {
          report(
            "a # heading isn't allowed: title is the page's heading, and sections start with ##",
            start,
          );
        }
        const same = headings.find((h) => h.depth === 2 && h.anchor === id);
        if (node.depth === 2 && same) {
          report(
            `the heading "${text}" has the same address, #${id}, as "${same.text}"`,
            start,
          );
        }
        headings.push({ text, anchor: id, depth: node.depth, line });
        // Both as written and as read: an escape can hide one from either.
        if (figuresIn(`${body.slice(start, end)}\n${text}`).length > 0) {
          report(
            "a heading can't hold a figure: its address would change with the value",
            start,
          );
        }
        break;
      }
      case "blockquote": {
        const from = node.children[0]?.position?.start.offset ?? start;
        const first = body.slice(from).split("\n")[0] ?? "";
        if (first.startsWith("[!") && !CALLOUT.test(first)) {
          report(
            "a callout starts with a line that is only [!NOTE], [!TIP], [!WARNING] or [!IMPORTANT]",
            start,
          );
        }
        break;
      }
      case "link":
      case "definition": {
        if (node.type === "link" && plainText(node).trim() === "") {
          report("the link has no text", start);
        }
        const url = resolveLink(node, file, audience, (message) =>
          report(message, start),
        );
        if (url === undefined) break;
        links.push({ written: node.url, url, line });
        const address = addresses.get(node);
        if (address && url !== node.url) edits.push({ ...address, url });
        break;
      }
    }
  });

  let absolute = body;
  for (const { start, end, url } of edits.sort((a, b) => b.start - a.start)) {
    absolute = absolute.slice(0, start) + url + absolute.slice(end);
  }
  return { body: absolute, tree, headings, links };
}

/** A link's address in the release; undefined, and a problem, if it has none. */
function resolveLink(
  { url }: Link | Definition,
  file: string,
  audience: DocsArticle["audience"] | undefined,
  report: (message: string) => void,
): string | undefined {
  if (url === "#") {
    report("the link # names no section");
    return undefined;
  }
  if (url.startsWith("#") || /^mailto:/i.test(url)) return url;
  if (/^https?:/i.test(url)) {
    if (/^https?:\/\//i.test(url) && URL.canParse(url)) return url;
    report(`the link ${url} isn't a full address`);
    return undefined;
  }
  const [path = "", ...section] = url.split("#");
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) || !/^[^/?][^?]*\.md$/.test(path)) {
    report(
      `the link ${url} must be the .md file of an article, or a full https:// address`,
    );
    return undefined;
  }
  if (audience === "staff") {
    report(
      `the link ${url} can't be used: staff articles have no address to link to`,
    );
    return undefined;
  }
  const target = posix.join(posix.dirname(file), path);
  if (!target.startsWith("articles/")) {
    report(`the link ${url} leads outside articles/`);
    return undefined;
  }
  const slug = slugOf(target);
  const page = slug === "" ? DOCS_URL : `${DOCS_URL}/${slug}`;
  return section.length > 0 ? `${page}#${section.join("#")}` : page;
}

function firstLine(html: string): string {
  const line = html.split("\n")[0] ?? "";
  return line.length > 60 ? `${line.slice(0, 60)}...` : line;
}
