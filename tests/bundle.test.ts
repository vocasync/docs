import { afterAll, describe, expect, test } from "bun:test";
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

  test("a version that isn't x.y.z is an error", () => {
    const root = repo({}, { version: "1.2" });
    expect(() => bundle(root, publicConfig)).toThrow("x.y.z");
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

  test("two articles with the same order in one category is an error", () => {
    const root = repo({
      "a.md": page("a"),
      "b.md": page("b"),
      "c.md": page("c", "Hi.\n", { category: "Studio" }),
    });
    expect(problems(root)).toEqual([
      "articles/b.md: order 10 is already used in this category by articles/a.md",
    ]);
  });

  test("a file that isn't a .md file is an error", () => {
    const root = repo({ "a.mdx": "Hi.\n" });
    expect(problems(root)).toEqual([
      "articles/a.mdx: only .md files belong in articles/",
    ]);
  });
});

test("a link to an article with broken frontmatter isn't reported as missing", () => {
  const root = repo({ "a.md": page("a", "[x](b.md)\n"), "b.md": "Hi.\n" });
  expect(problems(root)).toEqual([
    "articles/b.md: the file must start with frontmatter between two --- lines",
  ]);
});
