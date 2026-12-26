/**
 * Rules about what the public pages may say: claims that were once wrong on
 * a page and must not come back. They run when `docs.config.ts` has
 * `copyRules: true`.
 *
 * The rules are strict, because a pattern can't tell a true sentence from a
 * wrong one. A true sentence that one refuses goes in copy-exceptions.json;
 * a rule is only made narrower where that can't let a wrong claim through.
 */
import type { Nodes } from "mdast";
import { visit } from "unist-util-visit";
import listed from "../copy-exceptions.json";
import type { ArticleFile, Problem } from "./article";

/** A true sentence that a rule refuses. */
export type Exception = {
  /** The article's file, `articles/billing.md`. */
  article: string;
  /** The whole sentence, table row or line of code, as the problem gives it. */
  text: string;
  reason: string;
};

const EXCEPTIONS_FILE = "copy-exceptions.json";

/** A piece of a page as a reader sees it: no markdown marks, on one line. */
type Text = {
  text: string;
  /** The same with backticks around its code, as an exception is written. */
  shown: string;
  /** For each character of `text`, where it is in `shown`. */
  places: number[];
  /** For each character of `text`, whether it is code. */
  code: boolean[];
  line: number;
  /** The lines it was written on, to say which one a match is on. */
  written: string[];
  /** A search keyword, a link's address and a line of code aren't sentences. */
  kind: "prose" | "row" | "code" | "keyword" | "address";
};

type Rule = {
  pattern: RegExp;
  /** Why the wording is wrong, after the words that were found. */
  message: string;
  /** In code alone, or everywhere but in code samples; everywhere otherwise. */
  only?: "code" | "prose";
  applies?: (slug: string) => boolean;
};

const COUNTED = "voices?|languages?|locales?|formats";
/** What a number before it measures, so that it is no count of voices. */
const UNIT = [
  "[kmgt]i?b|k?hz|[km]bps|bits?|ms|px",
  "(?:milli)?seconds?|minutes?|hours?|days?|weeks?|months?|years?",
  "parts?",
].join("|");
/** A word between a count and its noun; "20 for most languages" is no count. */
const ADJECTIVE = `(?!(?:for|in|of|per|to|with|and|or|by)\\b|(?:${UNIT})(?![\\w-]))[a-z-]+\\s+`;
/** "In 2026 voices were renamed", at the start of a sentence. */
const YEAR = "(?<=(?:^|[.!?] )In )20\\d\\d voices\\b";

const RULES: Rule[] = [
  {
    pattern: /\bmonthly\b|\/ ?month\b|\bevery month\b|\bper month\b/i,
    message:
      "the free allowance renews on a rolling period of days, not each month",
  },
  {
    pattern:
      /invoices? (are|is) (automatically )?(generated|created|issued)|(generates?|creates?|issues?) an invoice/i,
    message: "a top-up gets a receipt, and no invoice is created",
  },
  {
    // "57 languages", "15 supported languages", "a 14-language subset"
    pattern: new RegExp(
      `(?<![\\w$.{-])(?!${YEAR})(?:\\d+\\+?|nine)(?:-language\\b|\\s+(?:${ADJECTIVE}){0,2}?(?:${COUNTED})\\b)`,
      "i",
    ),
    message: "use the figure for this count, not a number",
  },
  {
    // "Languages: 14", and a table row with the two in separate cells
    pattern: new RegExp(
      `\\b(?:${COUNTED})\\s*[:|]\\s*\\d+\\+?(?!\\w|[.,]\\d|\\s*(?:${UNIT})(?![\\w-]))`,
      "i",
    ),
    message: "use the figure for this count, not a number",
    only: "prose",
  },
  {
    // "Write it in English once, then translate it" counts nothing.
    pattern:
      /English,?\s+(?:is\s+)?counted once|(?!(?<=\bin )English once,? then\b)English once\b|counted once[^.]{0,20}English/i,
    message: "US and UK English are counted as two locales",
  },
  {
    pattern: /\bKorean\b[^.]*\balign|\balign[^.]*\bKorean\b/i,
    message: "alignment doesn't support Korean",
  },
  {
    pattern:
      /Premium AI Refinement|Premium tier|£0\.100|£0\.09\/min|£0\.08 \/ min Premium/,
    message: "translation and subtitling have one tier",
  },
  {
    pattern: /\brefine\b/,
    message: "the API no longer takes this parameter",
    only: "code",
  },
  {
    pattern: /£0\.05 ?(\/|per) ?1(,000|k)/i,
    message: "this price is out of date: use the figure",
  },
  {
    pattern: /coming soon|aren['’]t live|are on the way|not live yet/i,
    message: "only the integrations page may announce what isn't released",
    applies: (slug) => slug !== "integrations",
  },
  {
    // "deleted on 1 May", "erased within a week", "delete it after 7 days"
    pattern:
      /\b(?:deleted|erased|removed|delete(?: it)?)\s+(?:(?!by mistake\b)(?:in|after|on|within|by|\d|seven)\b|\{|\d)/i,
    message: "say when deletion starts, never a day it is done by",
    applies: (slug) => slug === "account",
  },
  {
    pattern: /invoice number/i,
    message: "ask for a receipt or payment reference",
    applies: (slug) => slug === "account",
  },
];

/** Sentences a page must have, once the page exists. */
const REQUIRED: { slug: string; what: string; words: string | RegExp }[] = [
  {
    slug: "billing",
    what: "that a top-up gets a receipt",
    words: /receipt/i,
  },
  {
    slug: "account",
    what: "to give a receipt or payment reference",
    words: "receipt or payment reference",
  },
  {
    slug: "account",
    what: "when deletion starts",
    words:
      "Your account closes straight away, and your API keys stop working. Deletion starts after 7 days. To cancel, sign in and choose Cancel deletion before then.",
  },
  {
    slug: "account",
    what: "what the deletion request stops",
    words:
      "Unfinished work. Your unfinished workflows (those waiting for your review too) and jobs are stopped, their projects marked failed, and your queued Studio takes are cancelled. Cancelling the deletion doesn't restart them. Money reserved for unfinished workflows goes back to your balance when you ask to delete, so it's part of the balance you give up. To keep it, ask us for a refund before you ask to delete.",
  },
];

const OLD_VOICES = "alloy|ash|coral|echo|fable|onyx|nova|sage|shimmer";
/** An old name in quotes or in code, `"nova"`, or put to use, `voice=nova`. */
const OLD_VOICE = new RegExp(
  [
    `voice\\w*["']?\\s*[:=]\\s*["'\`]?(${OLD_VOICES})\\b`,
    `[:=]\\s*["'\`](${OLD_VOICES})["'\`]`,
    `--voice[=\\s]+["'\`]?(${OLD_VOICES})\\b`,
    // The command, not the voice: "Use `echo` to print the key".
    `(?!\`echo\` to print\\b)["'\`](${OLD_VOICES})["'\`]`,
  ].join("|"),
  "gi",
);

/** What the rules find wrong in these pages, and in the exceptions to them. */
export function checkCopy(
  files: ArticleFile[],
  exceptions: Exception[] = listed,
): Problem[] {
  const wrong = exceptions.filter((exception) => !isException(exception));
  const right = exceptions.filter(isException);
  const used = new Set<Exception>();

  const problems = files.flatMap((page) => [
    ...checkWording(page, (texts) => {
      const exception = right.find(
        ({ article, text }) => article === page.file && texts.includes(text),
      );
      if (exception) used.add(exception);
      return exception !== undefined;
    }),
    ...checkRequired(page),
  ]);
  return [
    ...problems,
    ...wrong.map(() => ({
      file: EXCEPTIONS_FILE,
      message: "each entry needs article, text and reason, and nothing else",
    })),
    ...right
      .filter((exception) => !used.has(exception))
      .map(({ article, text }) => ({
        file: EXCEPTIONS_FILE,
        message: `remove "${text}": ${article} has no such whole sentence that a rule refuses, or it is listed twice`,
      })),
  ];
}

function isException(value: unknown): value is Exception {
  if (typeof value !== "object" || value === null) return false;
  const entries = Object.entries(value);
  return (
    entries.length === 3 &&
    entries.every(
      ([name, text]) =>
        ["article", "text", "reason"].includes(name) &&
        typeof text === "string" &&
        text.trim() !== "",
    )
  );
}

/** `isExcepted` is given the whole texts a match is in: its sentence, and all. */
function checkWording(
  page: ArticleFile,
  isExcepted: (texts: string[]) => boolean,
): Problem[] {
  const { file, article } = page;
  const problems: Problem[] = [];
  for (const text of textsOf(page)) {
    const read = (
      matches: { found: string; start: number; end: number }[],
      describe: (found: string) => string,
    ) => {
      const told = new Set<string>();
      for (const { found, start, end } of matches) {
        const sentence = sentenceAt(text, start, end);
        if (told.has(sentence)) continue;
        told.add(sentence);
        if (isExcepted([sentence, text.shown])) continue;
        const entry = {
          article: file,
          text: sentence,
          reason: "why it is true",
        };
        problems.push({
          file,
          line: text.line + lineOf(text, found, start),
          message: `${describe(found)}. Change the text or, if it is true as it stands, add it to ${EXCEPTIONS_FILE}: ${JSON.stringify(entry)}`,
        });
      }
    };

    for (const { pattern, message, only, applies } of RULES) {
      if (text.kind === "address") continue;
      if (applies && !applies(article.slug)) continue;
      if (only === "prose" && text.kind === "code") continue;
      const matches = allMatches(pattern, text.text)
        .filter(({ start }) => only !== "code" || text.code[start])
        .map(({ found, start, end }) => ({
          found,
          start: text.places[start] ?? 0,
          end: (text.places[end - 1] ?? 0) + 1,
        }));
      read(matches, (found) => `"${found}": ${message}`);
    }
    if (text.kind !== "keyword") {
      read(
        allMatches(OLD_VOICE, text.shown),
        (found) => `${found}: use one of today's voice names in examples`,
      );
    }
  }
  return problems;
}

/**
 * Every match, one for each place it can start: a match that begins in an
 * excepted sentence must not hide the one that begins in the next.
 */
function allMatches(pattern: RegExp, text: string) {
  const again = new RegExp(pattern.source, pattern.ignoreCase ? "gi" : "g");
  const matches: { found: string; start: number; end: number }[] = [];
  for (let match = again.exec(text); match; match = again.exec(text)) {
    const start = match.index;
    matches.push({
      found: match[0].trim(),
      start,
      end: start + match[0].length,
    });
    again.lastIndex = start + 1;
  }
  return matches;
}

/** The sentence of `shown` that holds a match, or all of it if none does. */
function sentenceAt({ shown, kind }: Text, start: number, end: number): string {
  if (kind !== "prose") return shown;
  let from = 0;
  for (const gap of shown.matchAll(/(?<=[.!?]["”’)`]?)\s+/g)) {
    if (gap.index >= end) {
      return from <= start ? shown.slice(from, gap.index) : shown;
    }
    from = gap.index + gap[0].length;
  }
  return from <= start ? shown.slice(from) : shown;
}

/** Which of the lines a text was written on holds a match, counted from 0. */
function lineOf({ shown, written }: Text, found: string, start: number) {
  let earlier = shown.slice(0, start).split(found).length - 1;
  for (const [index, line] of written.entries()) {
    const here = line.split(found).length - 1;
    if (here > earlier) return index;
    earlier -= here;
  }
  return Math.max(
    written.findIndex((line) => line.includes(found)),
    0,
  );
}

function checkRequired(page: ArticleFile): Problem[] {
  const required = REQUIRED.filter(({ slug }) => slug === page.article.slug);
  if (required.length === 0) return [];
  const all = textsOf(page)
    .filter(({ kind }) => kind !== "address")
    .map(({ text }) => text)
    .join(" ")
    .replaceAll("’", "'");
  return required
    .filter(({ words }) =>
      typeof words === "string" ? !all.includes(words) : !words.test(all),
    )
    .map(({ what, words }) => ({
      file: page.file,
      message: `the page must say ${what}${typeof words === "string" ? `: "${words}"` : ""}`,
    }));
}

/**
 * The frontmatter's texts, then each paragraph, heading, table row, line of
 * code and link address.
 */
function textsOf({ fields, tree, bodyLine, source }: ArticleFile): Text[] {
  const lines = source.split("\n");
  const texts: Text[] = fields.map(({ name, text, line }) => ({
    ...asShown([{ text, code: false }]),
    line,
    written: [text],
    kind: /(^|\.)keywords\.\d+$/.test(name) ? "keyword" : "prose",
  }));
  visit(tree, (node) => {
    const first = (node.position?.start.line ?? 1) - 1;
    const written = lines.slice(first, node.position?.end.line);
    const line = bodyLine + first;
    if (node.type === "code") {
      for (const [index, text] of written.entries()) {
        texts.push({
          ...asShown([{ text, code: false }]),
          code: Array.from(text, () => true),
          line: line + index,
          written: [text],
          kind: "code",
        });
      }
    } else if (node.type === "paragraph" || node.type === "heading") {
      texts.push({ ...asShown(pieces(node)), line, written, kind: "prose" });
    } else if (node.type === "tableRow") {
      const cells = node.children.flatMap((cell, index) => [
        { text: index === 0 ? "" : " | ", code: false },
        ...pieces(cell),
      ]);
      texts.push({ ...asShown(cells), line, written, kind: "row" });
    } else if (node.type === "link" || node.type === "definition") {
      const address = asShown([
        { text: `${node.url} "${node.title ?? ""}"`, code: false },
      ]);
      texts.push({ ...address, line, written, kind: "address" });
    }
  });
  return texts;
}

type Piece = { text: string; code: boolean };

/** The words of a paragraph, and which of them are code. */
function pieces(node: Nodes): Piece[] {
  if ("children" in node) return node.children.flatMap(pieces);
  if (node.type === "break") return [{ text: " ", code: false }];
  const text = "value" in node ? node.value : "";
  return [{ text, code: node.type === "inlineCode" }];
}

/** Puts pieces on one line, with and without the backticks around code. */
function asShown(
  all: Piece[],
): Pick<Text, "text" | "shown" | "places" | "code"> {
  let text = "";
  let shown = "";
  const places: number[] = [];
  const code: boolean[] = [];
  for (const piece of all) {
    if (piece.code) shown += "`";
    for (const char of piece.text.replace(/\s+/g, " ").split("")) {
      if (char === " " && (text === "" || text.endsWith(" "))) continue;
      places.push(shown.length);
      code.push(piece.code);
      text += char;
      shown += char;
    }
    if (piece.code) shown += "`";
  }
  return { text: text.trimEnd(), shown: shown.trimEnd(), places, code };
}
