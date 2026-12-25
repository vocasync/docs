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
  /** `span` is a piece of code inside a sentence, which `prose` holds too. */
  kind: "prose" | "code" | "span";
};

/**
 * A wording that is wrong. Each pattern is tried on one sentence at a time, or
 * on one line of code. A rule must let every true sentence through: when it
 * refuses one, narrow the rule and add the sentence to its tests.
 */
type Rule = {
  pattern: RegExp;
  /** Why the wording is wrong, after the words that were found. */
  message: string;
  /** Where it is looked for; sentences and code blocks unless given. */
  reads?: "prose" | "code";
  /** Only in a sentence that mentions this. */
  about?: RegExp;
  /** Never in a sentence that mentions this. */
  unless?: RegExp;
  /** Not when the sentence says no, anywhere or before the words end. */
  negated?: "anywhere" | "before";
  /** Look in each half of "one thing is so, and another isn't" by itself. */
  byClause?: boolean;
  applies?: (slug: string) => boolean;
};

const SENTENCE_END = /(?<=[.!?]["”’)]?)\s+/;
const CLAUSE_END =
  /;\s+|,\s+(?=(?:but|while|whereas|so)\s)|,\s+(?=and\s[\w ]{1,30}\b(?:is|are|isn|aren|can|has|have|covers?|needs?)\b)/;

/** "Not just" and "you don't need to" don't deny what they are said with. */
const NEGATION =
  /\b(?:no|never|nor|neither|cannot|not(?!\s(?:just|only)\b))\b|n['’]t\b(?!\s(?:just|only|need|have to)\b)/i;

const COUNTED = "voices|languages|locales|formats";
/**
 * A count that would be a claim about the product: 5 to 999. Smaller ones are
 * ordinary ("compare 2 voices"), larger ones are years and sample rates.
 */
const COUNT = "(?<![\\w$.,{-])(?:[5-9]|[1-9]\\d{1,2})\\+?";
/** What a number before it counts something else: "10 MB", "12 choose". */
const NOT_BETWEEN = [
  "for|in|of|per|by|to|at|on|from|with|and|or|as|if|the|a|an|is|are",
  "all|both|each|every|most|then|when|where|choose|pick|select",
  "[kmgt]i?b|k?hz|k?bps|ms|px|percent",
  "(?:milli)?seconds?|minutes?|hours?|days?|weeks?|months?|years?",
  "characters?|chars?|words?|lines?|cues?|paragraphs?|parts?|pages?",
  "files?|documents?|projects?|takes?|steps?|samples?|times?",
].join("|");
const ADJECTIVE = `(?!(?:${NOT_BETWEEN})\\b)[a-z-]+\\s+`;

const MONTH =
  "(?:january|february|march|april|may|june|july|august|september|october|november|december)";
const LENGTH = "(?:hour|day|week|fortnight|month|year)";
/** A time by which something is done: "7 days", "a week", "1 May". */
const TIME = [
  `(?:\\d+|\\{\\{[^}]+\\}\\}|one|two|three|seven|ten|fourteen|thirty)[- ]${LENGTH}`,
  "\\{\\{date\\.[^}]+\\}\\}",
  `\\d{1,2}(?:st|nd|rd|th)? ${MONTH}\\b`,
  `${MONTH}\\b`,
  "\\d{4}-\\d{2}-\\d{2}",
  `(?:a|the|the same|the next|the following|that|a few) ${LENGTH}`,
  "(?:the )?end of|today\\b|tomorrow\\b",
].join("|");
const ABOUT_TIME = "(?:(?:a|an|the|about|around|at most|up to) )?";

const COUNT_MESSAGE = "use the figure for this count, not a number";

const RULES: Rule[] = [
  {
    pattern: /\bmonthly\b|\/ ?month\b|\bevery month\b|\bper month\b/i,
    about: /\bfree\b(?! to\b)|\ballowance\b|\brenew(?:s|ed)?\b|\bresets?\b/i,
    message:
      "the free allowance renews on a rolling period of days, not each month",
  },
  {
    pattern:
      /invoices? (are|is) (automatically )?(generated|created|issued)|(generates?|creates?|issues?) an invoice/i,
    negated: "before",
    message: "a top-up gets a receipt, and no invoice is created",
  },
  {
    // "57 languages", "15 supported languages", "a 14-language subset"
    pattern: new RegExp(
      `(?<!\\b(?:step|page|version|section|chapter)\\s)(?:${COUNT}|\\bnine)(?:-language\\b|\\s+(?:${ADJECTIVE}){0,2}?(?:${COUNTED})\\b)`,
      "i",
    ),
    message: COUNT_MESSAGE,
  },
  {
    // "Languages: 14", and a table row with the two in separate cells
    pattern: new RegExp(
      `\\b(?:${COUNTED})\\s*[:|]\\s*${COUNT}(?=\\s*(?:$|[|;)(]|[.,](?!\\d)|supported\\b|available\\b|in total\\b))`,
      "i",
    ),
    reads: "prose",
    message: COUNT_MESSAGE,
  },
  {
    pattern:
      /English,?\s+(?:is\s+)?counted once|counted once[^.]{0,20}English|\bcount(?:s|ed|ing)?\s+English\s+(?:only\s+)?once\b|\blanguages,?\s+\(?(?:with\s+)?English\s+once\b/i,
    message: "US and UK English are counted as two locales",
  },
  {
    pattern: /\bKorean\b.*\balign|\balign.*\bKorean\b/i,
    byClause: true,
    negated: "anywhere",
    message: "alignment doesn't support Korean",
  },
  {
    pattern:
      /Premium AI Refinement|Premium tier|£0\.100|£0\.09\/min|£0\.08 \/ min Premium/,
    negated: "before",
    message: "translation and subtitling have one tier",
  },
  {
    // As a parameter; a comment may say to refine something.
    pattern: /--refine\b|\brefine\b(?!\s+[a-z])/,
    reads: "code",
    message: "the API no longer takes this parameter",
  },
  {
    pattern: /£0\.05 ?(\/|per) ?1(,000|k)/i,
    message: "this price is out of date: use the figure",
  },
  {
    pattern: /coming soon/i,
    message: "only the integrations page may announce what isn't released",
    applies: (slug) => slug !== "integrations",
  },
  {
    pattern: /aren['’]t live|are on the way|not live yet/i,
    // The reader's own work can be on its way too.
    unless: /\bpublish|\bchanges?\b|\bedits?\b|\byours?\b/i,
    message: "only the integrations page may announce what isn't released",
    applies: (slug) => slug !== "integrations",
  },
  {
    // "deleted on 1 May", "erased within a week", "delete it after 7 days"
    pattern: new RegExp(
      `\\b(?:deleted|erased|removed|delete(?: it)?)\\s+(?:(?:in|after|on|within|by)\\s+)?${ABOUT_TIME}(?:${TIME})`,
      "i",
    ),
    // These do go on a known day, and aren't the account.
    unless: /\bRecently deleted\b|\blogs?\b/i,
    message: "say when deletion starts, never a day it is done by",
    applies: (slug) => slug === "account",
  },
  {
    pattern: /invoice number/i,
    unless: /\b(?:no|not|never)\b|n['’]t\b/i,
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
/** An old name in quotes or in code, `"nova"`, but not as a colour. */
const OLD_VOICE_QUOTED = new RegExp(
  `(?<!colou?r["']?\\s*[:=]\\s*)["'\`](${OLD_VOICES})["'\`]`,
  "i",
);
/** An old name put to use, which a word like "legacy" doesn't excuse. */
const OLD_VOICE_USED = new RegExp(
  [
    `voice\\w*["']?\\s*[:=]\\s*["'\`]?(${OLD_VOICES})\\b`,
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
    for (const rule of RULES) {
      if (rule.applies && !rule.applies(article.slug)) continue;
      const wanted =
        kind === "span"
          ? rule.reads === "code"
          : rule.reads === undefined || rule.reads === kind;
      if (!wanted) continue;
      const found = findWording(rule, kind === "prose" ? text : [text]);
      if (found === undefined) continue;
      const index = written.findIndex((one) => one.includes(found));
      problems.push({
        file,
        line: line + Math.max(index, 0),
        message: `"${found.trim()}": ${rule.message}`,
      });
    }
  }
  return problems;
}

/** The first wrong words in a text, or in a line of code. */
function findWording(rule: Rule, text: string | [string]): string | undefined {
  const { pattern, about, unless, negated, byClause } = rule;
  let pieces = typeof text === "string" ? text.split(SENTENCE_END) : text;
  if (byClause) pieces = pieces.flatMap((piece) => piece.split(CLAUSE_END));
  for (const piece of pieces) {
    const match = pattern.exec(piece);
    if (!match) continue;
    if (about && !about.test(piece)) continue;
    if (unless?.test(piece)) continue;
    const upTo =
      negated === "before" ? match.index + match[0].length : piece.length;
    if (negated && NEGATION.test(piece.slice(0, upTo))) continue;
    return match[0];
  }
  return undefined;
}

/**
 * Old voice names, in quotes or in code where voices are the subject. The
 * search keywords may hold them, and so may a sentence about the old names.
 */
function checkVoiceNames(page: ArticleFile): Problem[] {
  const { file, fields, tree, source, bodyLine } = page;
  const problems: Problem[] = [];
  const read = (text: string, line: number, subject = text) => {
    const quoted =
      /voice/i.test(subject) && !/legacy|deprecated/i.test(text)
        ? OLD_VOICE_QUOTED.exec(text)
        : null;
    const match = OLD_VOICE_USED.exec(text) ?? quoted;
    if (!match) return;
    const message = `${match[0].trim()}: use one of today's voice names in examples`;
    problems.push({ file, line, message });
  };

  for (const { name, text, line } of fields) {
    if (!/(^|\.)keywords\.\d+$/.test(name)) read(text, line);
  }
  const lines = source.split("\n");
  visit(tree, (node) => {
    const first = (node.position?.start.line ?? 1) - 1;
    const written = lines.slice(first, node.position?.end.line);
    if (node.type === "code" || node.type === "table") {
      for (const [index, text] of written.entries()) {
        read(text, bodyLine + first + index, written.join("\n"));
      }
    } else if (node.type === "paragraph" || node.type === "heading") {
      let line = bodyLine + first;
      for (const sentence of written.join("\n").split(/(?<=[.!?]\s)/)) {
        read(sentence, line);
        line += sentence.split("\n").length - 1;
      }
    }
  });
  return problems;
}

function checkRequired(page: ArticleFile): Problem[] {
  const required = REQUIRED.filter(({ slug }) => slug === page.article.slug);
  if (required.length === 0) return [];
  const all = textsOf(page)
    .filter(({ kind }) => kind !== "span")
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
    } else if (node.type === "inlineCode") {
      texts.push({ text: node.value, line, written, kind: "span" });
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
