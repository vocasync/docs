import { afterAll, describe, expect, test } from "bun:test";
import { readArticle } from "../scripts/article";
import { check } from "../scripts/check";
import { checkCopy } from "../scripts/copy-rules";
import { lineWith, page, publicConfig, removeRepos, repo } from "./helpers";

afterAll(removeRepos);

/** What the rules say about a page with this body or frontmatter. */
function found(
  body: string,
  options: { slug?: string; fields?: Record<string, unknown> } = {},
): string[] {
  const slug = options.slug ?? "synthesis";
  const file = readArticle(
    `articles/${slug}.md`,
    page(slug, body, options.fields),
  );
  expect(file.problems).toEqual([]);
  return checkCopy([file]).map((problem) => problem.message);
}

const search = (description: string, keywords: string[] = []) => ({
  search: { description, keywords, sections: [] },
});

test("copy rules run only when docs.config.ts turns them on", async () => {
  const root = repo({ "a.md": page("a", "A monthly allowance.\n") });
  const on = await check(root, { ...publicConfig, copyRules: true });
  const off = await check(root, { ...publicConfig, copyRules: false });
  expect(on.errors).toHaveLength(1);
  expect(off.errors).toEqual([]);
});

test("a problem names the line, in the body and in the frontmatter", () => {
  const source = page("a", "Fine.\n\nFree, and\nrenewed monthly.\n", {
    description: "Free every month.",
  });
  expect(checkCopy([readArticle("articles/a.md", source)])).toEqual([
    {
      file: "articles/a.md",
      line: lineWith(source, "every month"),
      message: expect.stringContaining('"every month"'),
    },
    {
      file: "articles/a.md",
      line: lineWith(source, "renewed monthly"),
      message: expect.stringContaining('"monthly"'),
    },
  ]);
});

describe("the free allowance is never called monthly", () => {
  test.each([
    "A monthly allowance.",
    "15 free minutes / month.",
    "Free every\nmonth.",
    "Free **per** month.",
    "The allowance renews every month.",
    "It resets monthly.",
  ])("%p", (text) => {
    expect(found(`${text}\n`)).toHaveLength(1);
  });

  test("a calendar month may be named", () => {
    expect(
      found("Not from the start of a calendar month: every 30 days.\n"),
    ).toEqual([]);
  });
});

describe("no page says a top-up creates an invoice", () => {
  test.each([
    "Invoices are generated for each top-up.",
    "An invoice is automatically created.",
    "A top-up creates an invoice.",
    "An invoice is created for each top-up, not a receipt.",
    "You don't need to ask: Stripe creates an invoice.",
  ])("%p", (text) => {
    expect(found(`${text}\n`)).toHaveLength(1);
  });

  test("a receipt is fine", () => {
    expect(found("Stripe sends a receipt, not an invoice.\n")).toEqual([]);
  });
});

describe("a literal count of voices, languages or formats is an error", () => {
  test.each([
    "Speaks 57 languages.",
    "In **99**\nlanguages.",
    "Choose from 45 AI voices.",
    "Choose from nine voices.",
    "Choose from 9 voices.",
    "Over 100+ voices.",
    "Voices: 9.",
    "Languages: 14 supported",
    "The other 13 languages.",
    "15 supported languages.",
    "5 output formats.",
    "The 14-language subset.",
    "14 locales.",
    "Languages: 14",
    "| What | How many |\n|---|---|\n| Voices | 9 |",
    "```js\n// 57 languages\n```",
  ])("%p", (text) => {
    expect(found(`${text}\n`)).toHaveLength(1);
  });

  test("in the frontmatter too", () => {
    expect(
      found("Hi.\n", { fields: search("All 57 languages.") }),
    ).toHaveLength(1);
    expect(
      found("Hi.\n", { fields: search("All.", ["57 languages"]) }),
    ).toHaveLength(1);
  });

  test("a figure is fine, and so are other numbers", () => {
    expect(
      found(
        "Speaks {{count.speech_languages}} languages with {{count.voices}} voices, from {{list.formats}} formats.\n\nStep 2. Languages are listed below. Cues hold 42 characters in most languages, 20 for most languages, 5 in both formats.\n\n| Format | Sample rate |\n|---|---|\n| MP3 | 24000 |\n",
        { fields: search("{{count.speech_languages}} languages.") },
      ),
    ).toEqual([]);
  });

  test("English is never said to be counted once", () => {
    expect(found("English is counted once.\n")).toHaveLength(1);
    expect(found("All languages, with English once.\n")).toHaveLength(1);
  });

  test("Korean is never said to be aligned", () => {
    for (const wrong of [
      "Align speech in Japanese and Korean.",
      "Chinese, Japanese, and Korean are aligned.",
      "Alignment supports Chinese, Japanese, and Korean.",
      "Alignment works in Korean, not just Japanese.",
      "You don't need timings to align Korean.",
    ]) {
      expect(found(`${wrong}\n`)).toHaveLength(1);
    }
    expect(
      found("Korean is billed at Standard. Alignment is separate.\n"),
    ).toEqual([]);
  });
});

describe("retired offers", () => {
  test.each([
    "The Premium tier costs more.",
    "Turn on Premium AI Refinement.",
    "At £0.09/min.",
    "It costs £0.05 per 1,000 characters.",
    "It costs £0.05/1k.",
    '```json\n{ "refine": true }\n```',
    "```sh\ncurl -d refine=true\n```",
    "Send `refine` as well.",
  ])("%p is an error", (text) => {
    expect(found(`${text}\n`)).toHaveLength(1);
  });

  test("today's wording is fine", () => {
    expect(
      found("£0.03 per 1,000 characters. A premium feel, refined.\n"),
    ).toEqual([]);
  });
});

describe("no old voice name in an example", () => {
  test.each([
    '```json\n{ "voice": "alloy" }\n```',
    "```sh\ncurl -d voice=shimmer\n```",
    "```sh\nvocasync --voice onyx\n```",
    '```js\nconst VOICE = "nova"; // legacy name\n```',
    "Set the voice to `echo`.",
    '```json\n{\n  "voices": [\n    "alloy"\n  ]\n}\n```',
    "| Voice | Style |\n|---|---|\n| `nova` | Bright |",
  ])("%p is an error", (text) => {
    expect(found(`${text}\n`)).toHaveLength(1);
  });

  test("search keywords may hold them, and so may a line about the legacy names", () => {
    expect(
      found(
        'The legacy names (`alloy`, `ash`) still work.\n\nThe voices echo the source. Sage advice.\n\n```json\n{ "voice": "slate" }\n```\n',
        { fields: search("Old names.", ["alloy", "nova"]) },
      ),
    ).toEqual([]);
  });
});

describe('"coming soon"', () => {
  test.each([
    "Coming soon.",
    "They aren’t live.",
    "It is not live yet.",
    "More workflows are on the way.",
  ])("%p is an error", (text) => {
    expect(found(`${text}\n`)).toHaveLength(1);
  });

  test("the integrations page may say it", () => {
    expect(found("Coming soon.\n", { slug: "integrations" })).toEqual([]);
    expect(
      found("Coming soon.\n", { slug: "integrations/astro" }),
    ).toHaveLength(1);
  });
});

describe("billing and account", () => {
  const account = `Give a receipt or payment reference.

- **7 days to change your mind.** Your account closes straight away, and your API keys stop working. Deletion starts after 7 days. To cancel, sign in and choose Cancel deletion before then.
- **Unfinished work.** Your unfinished workflows (those waiting for your review too) and jobs are stopped, their projects marked failed, and your queued Studio takes are cancelled. Cancelling the deletion doesn’t restart them. Money reserved for unfinished workflows goes back to your balance when you ask, and is given up with it: to get it back, ask us for a refund before you delete.
`;
  const onAccount = (body: string) => found(body, { slug: "account" });

  test("billing says a top-up gets a receipt", () => {
    expect(found("Top up.\n", { slug: "billing" })).toEqual([
      expect.stringContaining("receipt"),
    ]);
    expect(found("You get a receipt.\n", { slug: "billing" })).toEqual([]);
  });

  test("the account page says all it must", () => {
    expect(onAccount(account)).toEqual([]);
  });

  test("the account page says receipt or payment reference, never invoice number", () => {
    expect(
      onAccount(account.replace("receipt or payment reference", "reference")),
    ).toHaveLength(1);
    expect(onAccount(`${account}\nGive an invoice number.\n`)).toHaveLength(1);
  });

  test("the account page says when deletion starts and what the request stops", () => {
    expect(
      onAccount(account.replace("Deletion starts after 7 days.", "")),
    ).toHaveLength(1);
    expect(
      onAccount(account.replace("Cancelling the deletion doesn’t", "It won’t")),
    ).toHaveLength(1);
  });

  test.each([
    "Your account is deleted after 7 days.",
    "Everything is erased within a week.",
    "We delete it after a 7-day window.",
    "It is deleted {{limit.days}} days later.",
    "Your account and projects are removed by 1 May.",
    "Your files are erased in seven days.",
    "Your account is deleted on {{date.erased}}.",
    "Everything is deleted by the end of the week.",
  ])("the account page names no fixed deletion day: %p", (text) => {
    expect(onAccount(`${account}\n${text}\n`)).toHaveLength(1);
  });

  test("a page that doesn't exist yet isn't missed", () => {
    expect(checkCopy([])).toEqual([]);
  });
});

// A rule that refuses a true sentence leaves its writer no way out.
describe("true, ordinary sentences are fine", () => {
  test.each([
    "Alignment doesn't support Korean.",
    "Korean isn’t available for alignment.",
    "Alignment isn't available in Chinese, Thai, and Korean.",
    "Korean is billed at Standard, and alignment is separate.",
    "Alignment covers Japanese, but not Korean.",
    "A top-up never creates an invoice.",
    "No invoices are created.",
    "Upload a 10 MB voice file.",
    "Record a 30 second voice sample.",
    "Record 30 seconds of voices.",
    "Split into 3 parts by voice.",
    "Compare 2 voices side by side, or one text in 3 languages.",
    "In 2026 voices were renamed.",
    "Send 1,000 characters in both languages.",
    "| Formats | 44100 Hz |\n|---|---|\n| Formats | 44.1 kHz |",
    "In step 12 choose languages.",
    "Publish a monthly podcast from one script.",
    "Feel free to publish a monthly podcast.",
    "You can refine the transcript before aligning it.",
    "```sh\n# refine the transcript first\n```",
    "Write it in English once, then translate it.",
    "Use `echo` to print the key.",
    "Use `echo` to print the key. Then choose a voice.",
    '```css\n.player { color: "coral" }\n```',
    '```js\nplay({ voice: "slate", color: "coral" })\n```',
    "Changes aren't live until you publish.",
    "Your edits are not live yet.",
    "There is no Premium tier.",
  ])("%p", (text) => {
    expect(found(`${text}\n`)).toEqual([]);
  });

  test.each([
    "Projects you removed by mistake can be restored.",
    "Files deleted in Studio go to Recently deleted.",
    "Documents in Recently deleted are removed after 30 days.",
    "You can delete 3 projects at once.",
    "Delete it in Settings.",
    "You don't need an invoice number.",
  ])("on the account page: %p", (text) => {
    const file = readArticle(
      "articles/account.md",
      page("account", `${text}\n`),
    );
    expect(checkCopy([file]).filter(({ line }) => line !== undefined)).toEqual(
      [],
    );
  });
});
