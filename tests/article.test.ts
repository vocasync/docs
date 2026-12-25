import { describe, expect, test } from "bun:test";
import { ArticleError, anchor, parseArticle } from "../scripts/article";
import { lineWith, page } from "./helpers";

/** Every problem `parseArticle` finds in a source. */
function problems(path: string, source: string): string[] {
  try {
    parseArticle(path, source);
  } catch (error) {
    if (error instanceof ArticleError) return error.problems;
    throw error;
  }
  return [];
}

const body = (path: string, text: string) =>
  parseArticle(path, page(path.slice(9, -3), text)).body;

describe("frontmatter", () => {
  test("a whole article becomes the release's shape", () => {
    const source = page("studio/narration", "Intro.\n\n## Voices\n\nText.\n", {
      title: "Narration",
      navTitle: "Narrate",
      metaTitle: "Narration in Studio",
      category: "Studio",
      order: 30,
      keywords: ["voices", "takes"],
      search: {
        title: "Narrating",
        description: "Voices and takes.",
        keywords: ["take"],
        sections: [
          {
            heading: "Voices",
            description: "Pick a voice.",
            keywords: ["voice"],
          },
        ],
      },
    });
    expect(parseArticle("articles/studio/narration.md", source)).toEqual({
      slug: "studio/narration",
      title: "Narration",
      navTitle: "Narrate",
      metaTitle: "Narration in Studio",
      category: "Studio",
      order: 30,
      audience: "public",
      updated: "2026-12-24",
      description: "What the page is about.",
      keywords: ["voices", "takes"],
      search: {
        title: "Narrating",
        description: "Voices and takes.",
        keywords: ["take"],
        sections: [
          {
            heading: "Voices",
            description: "Pick a voice.",
            keywords: ["voice"],
          },
        ],
      },
      body: "Intro.\n\n## Voices\n\nText.\n",
    });
  });

  test("the optional fields are left out when the file has none", () => {
    const article = parseArticle("articles/a.md", page("a"));
    expect(Object.keys(article)).not.toContain("navTitle");
    expect(Object.keys(article)).not.toContain("metaTitle");
    expect(Object.keys(article.search)).not.toContain("title");
  });

  test("index.md is the overview, with an empty slug and no category", () => {
    const article = parseArticle(
      "articles/index.md",
      page("", "Hello.\n", { category: "" }),
    );
    expect(article.slug).toBe("");
    expect(article.category).toBe("");
  });

  test("an absolute path works as well", () => {
    expect(
      parseArticle("/home/me/articles/docs/articles/a/b.md", page("a/b")).slug,
    ).toBe("a/b");
  });

  test("Windows line endings are read as line breaks", () => {
    const source = page("a", "Intro.\n\nMore.\n").replaceAll("\n", "\r\n");
    expect(parseArticle("articles/a.md", source).body).toBe(
      "Intro.\n\nMore.\n",
    );
  });

  test("a slug that isn't the file's path is an error", () => {
    const source = page("billing");
    expect(problems("articles/studio/billing.md", source)).toEqual([
      `articles/studio/billing.md:${lineWith(source, "slug:")}: slug is "billing", but the file's path makes it "studio/billing"`,
    ]);
  });

  test("a file name that can't be a page address is an error", () => {
    expect(problems("articles/My Page.md", page("My Page"))[0]).toContain(
      "lower case letters, digits and hyphens",
    );
  });

  test.each([
    "title",
    "slug",
    "category",
    "order",
    "audience",
    "updated",
    "description",
    "keywords",
    "search",
  ])("a missing %s is an error", (field) => {
    expect(
      problems("articles/a.md", page("a", "Hi.\n", { [field]: undefined })),
    ).toEqual([`articles/a.md: ${field} is missing`]);
  });

  test("a missing field inside search is an error", () => {
    expect(
      problems("articles/a.md", page("a", "Hi.\n", { search: {} })),
    ).toEqual([
      expect.stringContaining("search.description is missing"),
      expect.stringContaining("search.keywords is missing"),
      expect.stringContaining("search.sections is missing"),
    ]);
  });

  test("an unknown field is an error, inside search too", () => {
    const source = page("a", "Hi.\n", {
      author: "me",
      search: { description: "D.", keywords: [], sections: [], boost: 2 },
    });
    expect(problems("articles/a.md", source)).toEqual([
      `articles/a.md:${lineWith(source, "boost:")}: search.boost isn't a field of an article`,
      `articles/a.md:${lineWith(source, "author:")}: author isn't a field of an article`,
    ]);
  });

  test.each([
    ["title", 5, "title must be text"],
    ["title", "", "title is empty"],
    ["order", "10", "order must be a whole number"],
    ["order", 1.5, "order must be a whole number"],
    ["audience", "everyone", 'audience must be "public" or "staff"'],
    ["updated", "24 December", "updated must be a date"],
    ["updated", "2026-02-30", "updated must be a date"],
    ["keywords", "one, two", "keywords must be a list"],
    ["keywords", ["one", 2], "keywords.1 must be text"],
    ["search", "words", "search must hold"],
  ])("%s: %p is refused", (field, value, message) => {
    const found = problems("articles/a.md", page("a", "", { [field]: value }));
    expect(found).toHaveLength(1);
    expect(found[0]).toContain(message);
  });

  test("an unquoted figure is an error that says to quote it", () => {
    const source = page("a").replace("title: A page", "title: {{free.chars}}");
    expect(problems("articles/a.md", source)[0]).toMatch(
      /^articles\/a\.md:2: title must be text.*quotes/,
    );
  });

  test("a file without frontmatter, or with broken YAML, is an error", () => {
    expect(problems("articles/a.md", "Hello.\n")).toEqual([
      "articles/a.md:1: the file must start with frontmatter between two --- lines",
    ]);
    const broken = page("a").replace("title: A page", 'title: "A page');
    expect(problems("articles/a.md", broken)[0]).toMatch(
      /^articles\/a\.md:\d+: the frontmatter can't be read/,
    );
  });

  test("every problem is listed, not the first one alone", () => {
    const source = page("b", "<b>x</b>\n", { title: undefined, order: "x" });
    expect(problems("articles/a.md", source).length).toBeGreaterThanOrEqual(4);
  });

  test("a search.sections heading that isn't in the page is an error", () => {
    const source = page("a", "Intro.\n\n## Voices & `takes`\n\n### Small\n", {
      search: {
        description: "D.",
        keywords: [],
        sections: [
          { heading: "Voices & takes", description: "D.", keywords: [] },
          { heading: "Prices", description: "D.", keywords: [] },
          { heading: "Small", description: "D.", keywords: [] },
        ],
      },
    });
    expect(problems("articles/a.md", source)).toEqual([
      `articles/a.md:${lineWith(source, "heading: Prices")}: search.sections names "Prices", which isn't a ## heading in the page`,
      `articles/a.md:${lineWith(source, "heading: Small")}: search.sections names "Small", which isn't a ## heading in the page`,
    ]);
  });
});

describe("links", () => {
  test("a relative link becomes the page's address, index.md becomes /docs, the #section stays", () => {
    expect(
      body(
        "articles/studio/narration.md",
        "[a](../billing.md) [b](../billing.md#the-free-tier) [c](exports.md) [d](../index.md) [e](../index.md#studio)\n",
      ),
    ).toBe(
      "[a](https://vocasync.io/docs/billing) [b](https://vocasync.io/docs/billing#the-free-tier) [c](https://vocasync.io/docs/studio/exports) [d](https://vocasync.io/docs) [e](https://vocasync.io/docs#studio)\n",
    );
  });

  test("only the address changes: titles, angle brackets, tables and lists around it stay", () => {
    expect(
      body(
        "articles/a.md",
        '- **[a *b*](<b.md> "b.md")**\n\n| x |\n|---|\n| [b.md](b.md) |\n\n> [r][ref]\n\n[ref]: b.md#c\n',
      ),
    ).toBe(
      '- **[a *b*](https://vocasync.io/docs/b "b.md")**\n\n| x |\n|---|\n| [b.md](https://vocasync.io/docs/b) |\n\n> [r][ref]\n\n[ref]: https://vocasync.io/docs/b#c\n',
    );
  });

  test("full addresses, mail links and links within the page stay as written", () => {
    const text =
      "## Here\n\n[a](https://vocasync.io/pricing) [b](https://example.com/x.md) [c](mailto:support@vocasync.io) [d](#here)\n";
    expect(body("articles/a.md", text)).toBe(text);
  });

  test("links inside code blocks are left alone", () => {
    const text =
      "`[a](b.md)`\n\n```md\n[a](b.md)\n<Tag />\n```\n\n    [a](b.md)\n";
    expect(body("articles/a.md", text)).toBe(text);
  });

  test("a relative link that isn't a markdown file is an error", () => {
    const source = page("a", "[a](/pricing) and [b](billing)\n");
    const line = lineWith(source, "/pricing");
    expect(problems("articles/a.md", source)).toEqual([
      `articles/a.md:${line}: the link /pricing must be the .md file of an article, or a full https:// address`,
      `articles/a.md:${line}: the link billing must be the .md file of an article, or a full https:// address`,
    ]);
  });

  test("a link that isn't to a page or a mail address is an error", () => {
    expect(
      problems("articles/a.md", page("a", "[a](javascript:alert)\n"))[0],
    ).toContain("javascript:alert");
  });

  test("a staff article can't link to another by file, only by full address", () => {
    const source = page("a", "[a](b.md)\n", { audience: "staff" });
    expect(problems("articles/a.md", source)).toEqual([
      `articles/a.md:${lineWith(source, "b.md")}: the link b.md can't be used: staff articles have no address to link to`,
    ]);
    expect(
      problems(
        "articles/a.md",
        page("a", "[a](https://vocasync.io/docs/billing)\n", {
          audience: "staff",
        }),
      ),
    ).toEqual([]);
  });
});

describe("the body", () => {
  test("raw HTML outside code is an error, inside code it is fine", () => {
    const source = page(
      "a",
      "Fine: `<b>`.\n\n```html\n<b>x</b>\n```\n\nOne <b>bold</b>.\n\n<!-- note -->\n\n<Component />\n",
    );
    expect(problems("articles/a.md", source)).toEqual([
      `articles/a.md:${lineWith(source, "One <b>")}: raw HTML isn't allowed: <b>`,
      `articles/a.md:${lineWith(source, "One <b>")}: raw HTML isn't allowed: </b>`,
      `articles/a.md:${lineWith(source, "<!--")}: raw HTML isn't allowed: <!-- note -->`,
      `articles/a.md:${lineWith(source, "<Component")}: raw HTML isn't allowed: <Component />`,
    ]);
  });

  test("an image is an error", () => {
    expect(
      problems("articles/a.md", page("a", "![a](https://example.com/a.png)\n")),
    ).toEqual([expect.stringContaining("images aren't shown")]);
  });

  test("a figure inside a heading is an error", () => {
    expect(
      problems("articles/a.md", page("a", "## The {{free.days}} days\n")),
    ).toEqual([expect.stringContaining("a heading can't hold a figure")]);
    expect(
      problems("articles/a.md", page("a", "## The `{{ days }}` part\n")),
    ).toEqual([]);
  });
});

describe("anchor", () => {
  test.each([
    ["The free allowance", "the-free-allowance"],
    ["Charges & refunds", "charges-refunds"],
    ["What’s new?", "what-s-new"],
    ["  (v2.0)  ", "v2-0"],
  ])("%s is #%s", (text, slug) => {
    expect(anchor(text)).toBe(slug);
  });
});
