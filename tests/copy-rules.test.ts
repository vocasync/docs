import { afterAll, describe, expect, test } from "bun:test";
import { readArticle } from "../scripts/article";
import { check } from "../scripts/check";
import { checkCopy, type Exception } from "../scripts/copy-rules";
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
  return checkCopy([file], []).map((problem) => problem.message);
}

const search = (description: string, keywords: string[] = []) => ({
  search: { description, keywords, sections: [] },
});

test("copy rules run only when docs.config.ts turns them on", async () => {
  const root = repo({ "a.md": page("a", "A monthly allowance.\n") });
  const on = await check(root, { ...publicConfig, copyRules: true });
  const off = await check(root, { ...publicConfig, copyRules: false });
  // The repo's own exceptions are for its own articles, so they may show too.
  expect(on.errors.filter((e) => e.startsWith("articles/"))).toHaveLength(1);
  expect(off.errors).toEqual([]);
});

test("a problem names the line, in the body and in the frontmatter", () => {
  const source = page("a", "Fine.\n\nFree, and\nrenewed monthly.\n", {
    description: "Free every month.",
  });
  expect(checkCopy([readArticle("articles/a.md", source)], [])).toEqual([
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
    "15 minutes / month.",
    "It's free to align up to 15 minutes every month.",
    "Every account has a free tier. You get 15,000 characters every month.",
    "## The free tier\n\n- 15 minutes of alignment per month",
    "| What | Free |\n|---|---|\n| Alignment | 15 minutes / month |",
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
    "No setup is needed: each top-up creates an invoice.",
    "Your balance never expires, and each top-up creates an invoice.",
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
    "Compare 2 voices.",
    "Speaks 1000 languages.",
    "Choose from 2026 voices.",
    "In 45 voices.",
    "12 second-language voices.",
    "Languages: 14.",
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
        "Speaks {{count.speech_languages}} languages with {{count.voices}} voices, from {{list.formats}} formats.\n\nStep 2. Languages are listed below. Cues hold 42 characters in most languages, 20 for most languages, 5 in both formats.\n\n| Format | Sample rate |\n|---|---|\n| MP3 | 24000 |\n\nSend 1,000 characters in both languages.\n",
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
      "Alignment isn't limited to English: it covers Korean too.",
      "If the text isn't English, align it in Korean.",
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
    "If the result isn't good enough, use the Premium tier.",
    "Turn on Premium AI Refinement.",
    "At £0.09/min.",
    "It costs £0.05 per 1,000 characters.",
    "It costs £0.05/1k.",
    '```json\n{ "refine": true }\n```',
    "```sh\ncurl -d refine=true\n```",
    "Send `refine` as well.",
    "```js\nconst body = { refine };\n```",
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
    "If you leave it out, the default is `nova`.",
    '```json\n{ "speaker": "nova" }\n```',
    "The legacy setting works: set the voice to `nova`.",
    "Try [it](https://example.com/?voice=nova).",
    'Try [it](https://example.com "nova").',
    "Use `echo` to narrate.",
  ])("%p is an error", (text) => {
    expect(found(`${text}\n`)).toHaveLength(1);
  });

  test("search keywords may hold them, and so may ordinary words", () => {
    expect(
      found(
        'The voices echo the source. Sage advice.\n\n```json\n{ "voice": "slate" }\n```\n',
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
    "More languages are on the way, and your projects will get them.",
    "Team accounts are not live yet, so share your exports instead.",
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
- **Unfinished work.** Your unfinished workflows (those waiting for your review too) and jobs are stopped, their projects marked failed, and your queued Studio takes are cancelled. Cancelling the deletion doesn’t restart them. Money reserved for unfinished workflows goes back to your balance when you ask to delete, so it's part of the balance you give up. To keep it, ask us for a refund before you ask to delete.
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
    "Your projects, files and logs are deleted within 30 days.",
    "Your account, including anything in Recently deleted, is deleted within 7 days.",
  ])("the account page names no fixed deletion day: %p", (text) => {
    expect(onAccount(`${account}\n${text}\n`)).toHaveLength(1);
  });

  test("a page that doesn't exist yet isn't missed", () => {
    expect(checkCopy([], [])).toEqual([]);
  });
});

// Each of these narrows a rule in a way that can't let a wrong claim through.
describe("what looks like a wrong wording and isn't one", () => {
  test.each([
    "Upload a 10 MB voice file.",
    "Record a 30 second voice sample.",
    "Split into 3 parts by voice.",
    "In 2026 voices were renamed.",
    "| Formats | 44100 Hz |\n|---|---|\n| Formats | 44.1 kHz |",
    "You can refine the transcript before aligning it.",
    "Write it in English once, then translate it.",
    "Use `echo` to print the key.",
    "Use `echo` to print the key. Then choose a voice.",
  ])("%p", (text) => {
    expect(found(`${text}\n`)).toEqual([]);
  });

  test("on the account page", () => {
    const file = readArticle(
      "articles/account.md",
      page("account", "Projects you removed by mistake can be restored.\n"),
    );
    const problems = checkCopy([file], []);
    expect(problems.filter(({ line }) => line !== undefined)).toEqual([]);
  });
});

describe("exceptions", () => {
  /** The problems of one article, without those about what it must say. */
  const problems = (
    body: string,
    exceptions: Exception[],
    slug = "synthesis",
  ) =>
    checkCopy(
      [readArticle(`articles/${slug}.md`, page(slug, body))],
      exceptions,
    ).filter(({ message }) => !message.startsWith("the page must"));
  const except = (text: string, slug = "synthesis"): Exception => ({
    article: `articles/${slug}.md`,
    text,
    reason: "It is true.",
  });

  test.each([
    ["synthesis", "Alignment doesn't support Korean."],
    ["synthesis", "Korean isn't available for alignment."],
    ["synthesis", "A top-up never creates an invoice."],
    ["synthesis", "No invoices are created."],
    ["synthesis", "Publish a monthly podcast from one script."],
    ["synthesis", "Changes aren't live until you publish."],
    ["synthesis", "There is no Premium tier."],
    ["synthesis", "Compare 2 voices side by side."],
    ["synthesis", "The legacy name `alloy` still works."],
    ["account", "Files deleted in Studio go to Recently deleted."],
    ["account", "You don't need an invoice number."],
  ])("a true sentence of %s can be let through: %p", (slug, text) => {
    const body = `Before it. ${text} After it.\n`;
    expect(problems(body, [], slug)).toHaveLength(1);
    expect(problems(body, [except(text, slug)], slug)).toEqual([]);
  });

  test("the sentence is written as a reader sees it, whatever its marks and lines", () => {
    const body =
      "Fine. A **top-up**\nnever [creates an\ninvoice](https://x.y). Fine.\n";
    const text = "A top-up never creates an invoice.";
    expect(problems(body, [except(text)])).toEqual([]);
  });

  test.each([
    ["a list item", "- No monthly fee\n- Other\n", "No monthly fee"],
    [
      "a table row",
      "| Plan | Fee. |\n|---|---|\n| No. 1 | None / month |\n",
      "No. 1 | None / month",
    ],
    ["a heading", "## No monthly fee\n", "No monthly fee"],
    ["a line of code", "```sh\nls\n  # refine it\n```\n", "# refine it"],
  ])("so can %s", (_, body, text) => {
    expect(problems(body, [])).toHaveLength(1);
    expect(problems(body, [except(text)])).toEqual([]);
  });

  test("so can a text of the frontmatter", () => {
    const source = page("a", "Hi.\n", { description: "A monthly podcast" });
    const file = readArticle("articles/a.md", source);
    expect(checkCopy([file], [])).toHaveLength(1);
    expect(checkCopy([file], [except("A monthly podcast", "a")])).toEqual([]);
  });

  test("the problem says what to do, with an exception ready to copy", () => {
    const text = 'Our "monthly" podcast, made with `cat`.';
    const [problem] = problems(
      'Fine. Our "monthly" podcast, made with `cat`.\n',
      [],
    );
    expect(problem?.message).toStartWith('"monthly": ');
    expect(problem?.message).toContain("Change the text");
    expect(problem?.message).toContain("copy-exceptions.json");
    const entry = JSON.parse(/\{.*\}/.exec(problem?.message ?? "")?.[0] ?? "");
    expect(entry).toEqual({
      article: "articles/synthesis.md",
      text,
      reason: expect.any(String),
    });
    expect(
      problems('Fine. Our "monthly" podcast, made with `cat`.\n', [entry]),
    ).toEqual([]);
  });

  test("only that sentence is let through, and the other is on its own line", () => {
    const body = "A monthly podcast.\nA monthly allowance.\n";
    expect(problems(body, [except("A monthly podcast.")])).toEqual([
      {
        file: "articles/synthesis.md",
        line: lineWith(page("synthesis", body), "allowance"),
        message: expect.stringContaining("A monthly allowance."),
      },
    ]);
  });

  test.each([
    ["part of a sentence", "monthly"],
    ["other words", "A monthly podcasts."],
    ["a sentence no rule refuses", "Hello there."],
  ])("%s lets nothing through, and is an error", (_, text) => {
    const found = problems("Hello there. A monthly podcast.\n", [except(text)]);
    expect(found).toHaveLength(2);
    expect(found).toContainEqual({
      file: "copy-exceptions.json",
      message: expect.stringContaining(`"${text}"`),
    });
  });

  test("another article's exception lets nothing through", () => {
    const found = problems("A monthly podcast.\n", [
      except("A monthly podcast.", "other"),
    ]);
    expect(found.map(({ file }) => file).sort()).toEqual([
      "articles/synthesis.md",
      "copy-exceptions.json",
    ]);
  });

  test("the same exception twice is an error", () => {
    const one = except("A monthly podcast.");
    expect(problems("A monthly podcast.\n", [one, { ...one }])).toEqual([
      expect.objectContaining({ file: "copy-exceptions.json" }),
    ]);
  });

  test.each([
    ["no reason", { reason: " " }],
    ["no text", { text: undefined }],
    ["another field", { note: "x" }],
  ])("an exception with %s is an error", (_, change) => {
    const wrong = { ...except("A monthly podcast."), ...change };
    expect(problems("Hi.\n", [wrong as Exception])).toEqual([
      {
        file: "copy-exceptions.json",
        message: "each entry needs article, text and reason, and nothing else",
      },
    ]);
  });
});
