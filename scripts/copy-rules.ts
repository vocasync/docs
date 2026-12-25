/**
 * Rules about what the public pages may say: claims that were once wrong on
 * a page and must not come back. They run when `docs.config.ts` has
 * `copyRules: true`.
 */
import { toString as plainText } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import type { ArticleFile, Problem } from "./article";

/** A piece of a page as a reader sees it: no markdown marks, on one line. */
type Text = {
  text: string;
  line: number;
  /** The lines it was written on, to say which one a match is on. */
  written: string[];
  kind: "prose" | "code";
};

type Rule = {
  pattern: RegExp;
  /** Why the wording is wrong, after the words that were found. */
  message: string;
  /** Prose alone; otherwise code samples are read too. */
  proseOnly?: boolean;
  applies?: (slug: string) => boolean;
};

const COUNTED = "voices?|languages?|locales?|formats";
/** A word between a count and its noun; "20 for most languages" is no count. */
const ADJECTIVE = "(?!(?:for|in|of|per|to|with|and|or)\\b)[a-z-]+\\s+";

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
      `(?<![\\w$.{-])(?:\\d+\\+?|nine)(?:-language\\b|\\s+(?:${ADJECTIVE}){0,2}?(?:${COUNTED})\\b)`,
      "i",
    ),
    message: "use the figure for this count, not a number",
  },
  {
    // "Languages: 14", and a table row with the two in separate cells
    pattern: new RegExp(
      `\\b(?:${COUNTED})\\s*[:|]\\s*\\d+\\+?(?![\\w.,])`,
      "i",
    ),
    message: "use the figure for this count, not a number",
    proseOnly: true,
  },
  {
    pattern:
      /English,?\s+(?:is\s+)?counted once|English once\b|counted once[^.]{0,20}English/i,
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
      /\b(?:deleted|erased|removed|delete(?: it)?)\s+(?:in|after|on|within|by|\{|\d|seven)\b|\b(?:deleted|erased|removed|delete(?: it)?)\s+\{/i,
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
      "Unfinished work. Your unfinished workflows (those waiting for your review too) and jobs are stopped, their projects marked failed, and your queued Studio takes are cancelled. Cancelling the deletion doesn't restart them. Money reserved for unfinished workflows goes back to your balance when you ask, and is given up with it: to get it back, ask us for a refund before you delete.",
  },
];

const OLD_VOICES = "alloy|ash|coral|echo|fable|onyx|nova|sage|shimmer";
/** An old name in quotes or in code: `"nova"`. */
const OLD_VOICE_QUOTED = new RegExp(`["'\`](${OLD_VOICES})["'\`]`, "i");
/** An old name put to use, which a word like "legacy" doesn't excuse. */
const OLD_VOICE_USED = new RegExp(
  [
    `voice\\w*["']?\\s*[:=]\\s*["'\`]?(${OLD_VOICES})\\b`,
    `[:=]\\s*["'\`](${OLD_VOICES})["'\`]`,
    `--voice[=\\s]+["'\`]?(${OLD_VOICES})\\b`,
  ].join("|"),
  "i",
);

/** What the rules find wrong in these pages. */
export function checkCopy(files: ArticleFile[]): Problem[] {
  return files.flatMap((page) => [
    ...checkWording(page),
    ...checkVoiceNames(page),
    ...checkRequired(page),
  ]);
}

function checkWording(page: ArticleFile): Problem[] {
  const { file, article } = page;
  const problems: Problem[] = [];
  for (const { text, line, written, kind } of textsOf(page)) {
    for (const { pattern, message, proseOnly, applies } of RULES) {
      if (applies && !applies(article.slug)) continue;
      if (proseOnly && kind !== "prose") continue;
      const match = pattern.exec(text)?.[0];
      if (match === undefined) continue;
      const index = written.findIndex((one) => one.includes(match));
      problems.push({
        file,
        line: line + Math.max(index, 0),
        message: `"${match.trim()}": ${message}`,
      });
    }
  }
  return problems;
}

/** Old voice names, line by line; the search keywords may hold them. */
function checkVoiceNames({ file, fields, source, bodyLine }: ArticleFile) {
  const lines = [
    ...fields.filter(({ name }) => !/(^|\.)keywords\.\d+$/.test(name)),
    ...source
      .split("\n")
      .map((text, index) => ({ text, line: bodyLine + index })),
  ];
  return lines.flatMap(({ text, line }): Problem[] => {
    const match =
      OLD_VOICE_USED.exec(text) ??
      (/legacy|deprecated/i.test(text) ? null : OLD_VOICE_QUOTED.exec(text));
    if (!match) return [];
    const message = `${match[0].trim()}: use one of today's voice names in examples`;
    return [{ file, line, message }];
  });
}

function checkRequired(page: ArticleFile): Problem[] {
  const required = REQUIRED.filter(({ slug }) => slug === page.article.slug);
  if (required.length === 0) return [];
  const all = textsOf(page)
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

/** The frontmatter's texts, then each paragraph, heading, table row and code line. */
function textsOf({ fields, tree, bodyLine, source }: ArticleFile): Text[] {
  const lines = source.split("\n");
  const texts: Text[] = fields.map(({ text, line }) => ({
    text: oneLine(text),
    line,
    written: [text],
    kind: "prose",
  }));
  visit(tree, (node) => {
    const first = (node.position?.start.line ?? 1) - 1;
    const written = lines.slice(first, node.position?.end.line);
    const line = bodyLine + first;
    if (node.type === "code") {
      for (const [index, text] of written.entries()) {
        texts.push({ text, line: line + index, written: [text], kind: "code" });
      }
    } else if (node.type === "paragraph" || node.type === "heading") {
      const text = oneLine(plainText(node));
      texts.push({ text, line, written, kind: "prose" });
    } else if (node.type === "tableRow") {
      const text = oneLine(
        node.children.map((cell) => plainText(cell)).join(" | "),
      );
      texts.push({ text, line, written, kind: "prose" });
    }
  });
  return texts;
}

function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
