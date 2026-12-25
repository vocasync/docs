import { afterAll, describe, expect, test } from "bun:test";
import { check } from "../scripts/check";
import { lineWith, page, publicConfig, removeRepos, repo } from "./helpers";

const servers: { stop: (force?: boolean) => unknown }[] = [];

/** A server that answers GET /docs/figures with this response. */
function figuresServer(respond: () => Response): string {
  const server = Bun.serve({
    port: 0,
    hostname: "127.0.0.1",
    fetch: (request) =>
      new URL(request.url).pathname === "/docs/figures"
        ? respond()
        : new Response("no", { status: 404 }),
  });
  servers.push(server);
  return `http://127.0.0.1:${server.port}`;
}

afterAll(() => {
  removeRepos();
  for (const server of servers) server.stop(true);
});

const figures = () =>
  figuresServer(() => Response.json({ "free.days": "30", "free.chars": "1" }));

describe("figures", () => {
  const source = page(
    "a",
    "Every {{free.days}} days.\n\n```js\nstyle={{ color: 'red' }}\n{{free.gone}}\n```\n",
    {
      description: "{{free.chars}} characters.",
      keywords: ["{{free.lost}} days"],
    },
  );

  test("an unknown figure is an error when the figure list was fetched", async () => {
    const root = repo({ "a.md": source });
    const result = await check(root, publicConfig, { server: figures() });
    expect(result.errors).toEqual([
      `articles/a.md:${lineWith(source, "free.lost")}: {{free.lost}} isn't a figure`,
      `articles/a.md:${lineWith(source, "free.gone")}: {{free.gone}} isn't a figure`,
    ]);
    expect(result.warnings).toEqual([]);
  });

  test.each([
    ["nothing answers", () => "http://127.0.0.1:1"],
    [
      "the server fails",
      () => figuresServer(() => new Response("", { status: 500 })),
    ],
    [
      "the answer isn't a list of figures",
      () => figuresServer(() => new Response("<html>")),
    ],
    [
      "the answer is JSON of another shape",
      () => figuresServer(() => Response.json([1])),
    ],
  ])("it is a warning when %s", async (_, server) => {
    const root = repo({ "a.md": source });
    const result = await check(root, publicConfig, { server: server() });
    expect(result.errors).toEqual([]);
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain("4 figures not checked");
    expect(result.warnings[0]).toContain("free.gone");
  });

  test("a set that uses no figure asks for none", async () => {
    const result = await check(repo({ "a.md": page("a") }), publicConfig);
    expect(result).toEqual({ articles: 1, errors: [], warnings: [] });
  });
});

test("a name in braces that the site won't fill in is a warning, outside code", async () => {
  const source = page(
    "a",
    "Every {{ free.days }} days.\n\nOr **{{Free.days}}**, `{{ free.days }}`, {{ color: 'red' }}.\n\n```\n{{ free.days }}\n```\n",
    { description: "All {{free}} days." },
  );
  const { errors, warnings } = await check(
    repo({ "a.md": source }),
    publicConfig,
  );
  expect(errors).toEqual([]);
  expect(warnings).toEqual([
    `articles/a.md:${lineWith(source, "{{free}}")}: {{free}} isn't written as a figure, so the site shows it as it is`,
    `articles/a.md:${lineWith(source, "Every {{")}: {{ free.days }} isn't written as a figure, so the site shows it as it is`,
    `articles/a.md:${lineWith(source, "{{Free.days}}")}: {{Free.days}} isn't written as a figure, so the site shows it as it is`,
  ]);
});

describe("check", () => {
  test("passes on an empty set", async () => {
    expect(await check(repo({}), publicConfig)).toEqual({
      articles: 0,
      errors: [],
      warnings: [],
    });
  });

  test("lists the problems of the format and of the figures together", async () => {
    const root = repo({
      "a.md": page("a", "[x](gone.md)\n\n<b>\n\n{{free.gone}}\n"),
    });
    const result = await check(root, publicConfig, { server: figures() });
    expect(result.errors).toHaveLength(3);
  });

  test("the version must be x.y.z", async () => {
    const root = repo({}, { version: "1.2.3-rc.1" });
    const { errors } = await check(root, publicConfig);
    expect(errors).toEqual([expect.stringContaining("x.y.z")]);
  });

  test("the tag must equal package.json's version", async () => {
    const root = repo({});
    const errors = async (tag: string) =>
      (await check(root, publicConfig, { tag })).errors;
    expect(await errors("v1.2.3")).toEqual([]);
    expect(await errors("v1.2.4")).toEqual([
      "the tag is v1.2.4, but package.json's version makes it v1.2.3",
    ]);
    expect(await errors("1.2.3")).toHaveLength(1);
    expect(await errors("")).toHaveLength(1);
  });
});
