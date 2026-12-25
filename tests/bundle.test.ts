import { afterAll, describe, expect, test } from "bun:test";
import { symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ArticleError } from "../scripts/article";
import { bundle, loadArticles } from "../scripts/bundle";
import {
  lineWith,
  page,
  publicConfig,
  removeRepos,
  repo,
  staffConfig,
} from "./helpers";

afterAll(removeRepos);

const problems = (root: string, config = publicConfig) =>
  loadArticles(root, config).problems.map((p) => `${p.file}: ${p.message}`);

describe("bundle", () => {
  test("holds the version, the commit, the categories and every article", () => {
    const root = repo({
      "index.md": page("", "See [a](studio/a.md#part).\n", { category: "" }),
      "studio/a.md": page("studio/a", "Intro.\n\n## Part\n"),
    });
    const release = bundle(root, publicConfig);
    expect(release.version).toBe("1.2.3");
    expect(release.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(release.categories).toEqual(["", "Services", "Studio"]);
    expect(release.articles.map((a) => a.slug)).toEqual(["", "studio/a"]);
    expect(release.articles[0]?.body).toBe(
      "See [a](https://vocasync.io/docs/studio/a#part).\n",
    );
  });

  test("a set with a problem isn't bundled, and every problem is listed", () => {
    const root = repo({
      "a.md": page("a", "[x](missing.md)\n"),
      "b.md": page("b", "Hi.\n", { title: undefined }),
    });
    let thrown: unknown;
    try {
      bundle(root, publicConfig);
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(ArticleError);
    expect((thrown as ArticleError).problems).toHaveLength(3);
  });

  test.each(["1.2", "1.02.0", "01.2.0", "1.2.3-rc.1", "1.2.1234567890"])(
    "a version that isn't x.y.z is an error: %s",
    (version) => {
      const root = repo({}, { version });
      expect(() => bundle(root, publicConfig)).toThrow("x.y.z");
    },
  );

  test("a set too big for the site is an error", () => {
    const articles = Object.fromEntries(
      ["a", "b", "c", "d", "e"].map((slug, i) => [
        `${slug}.md`,
        page(slug, `${"a".repeat(99)}\n`.repeat(4_500), { order: i }),
      ]),
    );
    expect(problems(repo(articles))).toEqual([
      "articles/: the articles are over 2 MiB together",
    ]);
  });

  test("more articles than the site takes is an error", () => {
    const articles = Object.fromEntries(
      Array.from({ length: 501 }, (_, i) => [
        `a${i}.md`,
        page(`a${i}`, "Text.\n", { order: i }),
      ]),
    );
    expect(problems(repo(articles))).toEqual([
      "articles/: there are 501 articles, over the limit of 500",
    ]);
  });

  test("a figure in categories.json is an error", () => {
    const root = repo({}, { categories: ["", "The {{free.days}} days"] });
    expect(() => bundle(root, publicConfig)).toThrow("categories.json");
  });

  test("an empty set is fine", () => {
    expect(bundle(repo({}), publicConfig).articles).toEqual([]);
  });
});

describe("the articles together", () => {
  test("a link to a missing file or section is an error naming file and line", () => {
    const a = page(
      "a",
      "[ok](b.md#part)\n\n[one](gone.md)\n\n[two](b.md#gone) and [three](#gone)\n\n[four](https://vocasync.io/docs/gone)\n\n[five](../README.md)\n",
    );
    const root = repo({
      "a.md": a,
      "b.md": page("b", "Hi.\n\n## Part\n", { order: 20 }),
    });
    const found = loadArticles(root, publicConfig).problems;
    expect(found).toEqual([
      {
        file: "articles/a.md",
        line: lineWith(a, "[one]"),
        message: "the link gone.md leads to no article",
      },
      {
        file: "articles/a.md",
        line: lineWith(a, "[two]"),
        message:
          "the link b.md#gone leads to no section: articles/b.md has no heading for #gone",
      },
      {
        file: "articles/a.md",
        line: lineWith(a, "[two]"),
        message:
          "the link #gone leads to no section: articles/a.md has no heading for #gone",
      },
      {
        file: "articles/a.md",
        line: lineWith(a, "[four]"),
        message: "the link https://vocasync.io/docs/gone leads to no article",
      },
      {
        file: "articles/a.md",
        line: lineWith(a, "[five]"),
        message: "the link ../README.md leads outside articles/",
      },
    ]);
  });

  test.each([
    "http://vocasync.io/docs/gone",
    "https://VOCASYNC.io/docs/gone",
    "https://vocasync.io:443/docs/gone",
    "https://vocasync.io/docs/x/../gone",
    "https://vocasync.io/docs/b/",
    "https://vocasync.io/docs/b?x=1#gone",
  ])("however it is written, a link into the docs is checked: %s", (url) => {
    const root = repo({
      "a.md": page("a", `[x](${url})\n`),
      "b.md": page("b", "Hi.\n", { order: 20 }),
    });
    expect(problems(root)).toHaveLength(1);
  });

  test("a full address of an article, or of its section, is fine", () => {
    const root = repo({
      "index.md": page("", "Hi.\n", { category: "" }),
      "a.md": page(
        "a",
        "[x](http://VOCASYNC.io/docs/a#part) [y](https://vocasync.io/docs) [z](https://vocasync.io/docs/)\n\n## Part\n",
      ),
    });
    expect(problems(root)).toEqual([]);
  });

  test("a public article can't have a staff address", () => {
    const articles = {
      "staff.md": page("staff"),
      "staff/a.md": page("staff/a", "Hi.\n", { order: 20 }),
      "staffing.md": page("staffing", "Hi.\n", { order: 30 }),
    };
    expect(problems(repo(articles))).toEqual([
      "articles/staff.md: the address staff is kept for other use: name the file differently",
      "articles/staff/a.md: the address staff is kept for other use: name the file differently",
    ]);
    const staff = Object.fromEntries(
      Object.entries(articles).map(([name, source]) => [
        name,
        source.replace("audience: public", "audience: staff"),
      ]),
    );
    expect(problems(repo(staff), staffConfig)).toEqual([]);
  });

  test("only headings the site gives an address can be linked to", () => {
    const root = repo({
      "a.md": page("a", "[x](#three) [y](#four)\n\n### Three\n\n#### Four\n"),
    });
    expect(problems(root)).toEqual([
      expect.stringContaining("no heading for #four"),
    ]);
  });

  test("a link to the rest of the site isn't checked", () => {
    const root = repo({
      "a.md": page(
        "a",
        "[x](https://vocasync.io/pricing#gone) [y](https://vocasync.io/docs-extra)\n",
      ),
    });
    expect(problems(root)).toEqual([]);
  });

  test("a staff article's links to the public docs aren't checked", () => {
    const root = repo({
      "a.md": page("a", "[x](https://vocasync.io/docs/gone#gone)\n", {
        audience: "staff",
      }),
    });
    expect(problems(root, staffConfig)).toEqual([]);
  });

  test("an article for the other audience is an error", () => {
    const root = repo({ "a.md": page("a") });
    expect(problems(root, staffConfig)).toEqual([
      'articles/a.md: audience is "public", but this repo\'s articles are "staff"',
    ]);
  });

  test("a category outside categories.json is an error", () => {
    const root = repo({ "a.md": page("a", "Hi.\n", { category: "Extras" }) });
    expect(problems(root)).toEqual([
      'articles/a.md: category "Extras" isn\'t in categories.json',
    ]);
  });

  test("two articles with the same order in one category is an error, at the order's line", () => {
    const b = page("b");
    const root = repo({
      "a.md": page("a"),
      "b.md": b,
      "c.md": page("c", "Hi.\n", { category: "Studio" }),
    });
    expect(loadArticles(root, publicConfig).problems).toEqual([
      {
        file: "articles/b.md",
        line: lineWith(b, "order:"),
        message: "order 10 is already used in this category by articles/a.md",
      },
    ]);
  });

  test("a file that isn't a .md file is an error", () => {
    const root = repo({ "a.mdx": "Hi.\n" });
    expect(problems(root)).toEqual([
      "articles/a.mdx: only .md files belong in articles/",
    ]);
  });

  test("a link on disk or a hidden file is an error, .gitkeep isn't", () => {
    const root = repo({ "a.md": page("a") });
    symlinkSync(join(root, "articles/a.md"), join(root, "articles/b.md"));
    symlinkSync(join(root, "articles"), join(root, "articles/loop"));
    writeFileSync(join(root, "articles/.draft.md"), page("draft"));
    expect(problems(root)).toEqual([
      "articles/.draft.md: only .md files belong in articles/, and none that are hidden",
      "articles/b.md: only plain files and folders belong in articles/",
      "articles/loop: only plain files and folders belong in articles/",
    ]);
  });
});

test("a link to an article with broken frontmatter isn't reported as missing", () => {
  const root = repo({ "a.md": page("a", "[x](b.md)\n"), "b.md": "Hi.\n" });
  expect(problems(root)).toEqual([
    "articles/b.md: the file must start with frontmatter between two --- lines",
  ]);
});
