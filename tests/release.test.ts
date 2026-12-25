import { afterAll, beforeEach, expect, test } from "bun:test";
import { release } from "../scripts/release";
import {
  lineWith,
  page,
  publicConfig,
  removeRepos,
  repo,
  staffConfig,
} from "./helpers";

const SECRET = "s3cret-value-that-must-not-show";

type Received = {
  method: string;
  path: string;
  secret: string | null;
  body: unknown;
};
let received: Received[] = [];
let answer: () => Response;

/** A stand-in for the server that takes releases. */
const server = Bun.serve({
  port: 0,
  hostname: "127.0.0.1",
  async fetch(request) {
    received.push({
      method: request.method,
      path: new URL(request.url).pathname,
      secret: request.headers.get("x-docs-release-secret"),
      body: await request.json(),
    });
    return answer();
  },
});
const url = `http://127.0.0.1:${server.port}`;

beforeEach(() => {
  received = [];
  answer = () => Response.json({ ok: true, version: "1.2.3", articles: 1 });
});
afterAll(() => {
  removeRepos();
  server.stop(true);
});

async function run(
  root: string,
  options: {
    config?: typeof publicConfig;
    env?: Record<string, string>;
    dryRun?: boolean;
  } = {},
) {
  const output: string[] = [];
  const code = await release(root, {
    config: options.config ?? publicConfig,
    env: options.env ?? { TEST_RELEASE_SECRET: SECRET, DOCS_RELEASE_URL: url },
    dryRun: options.dryRun ?? false,
    print: (line) => output.push(line),
  });
  return { code, output: output.join("\n") };
}

test("posts the set with the secret, and prints the version and article count", async () => {
  const root = repo({ "a.md": page("a") });
  const { code, output } = await run(root);
  expect(code).toBe(0);
  expect(output).toContain("Released 1.2.3: 1 article");
  expect(received).toHaveLength(1);
  expect(received[0]).toMatchObject({
    method: "POST",
    path: "/docs/release",
    secret: SECRET,
    body: { version: "1.2.3", articles: [{ slug: "a", body: "Intro.\n" }] },
  });
  expect(Object.keys(received[0]?.body as object).sort()).toEqual([
    "articles",
    "categories",
    "commit",
    "version",
  ]);
  expect(output).not.toContain(SECRET);
});

test("the path, the secret's variable and the default server come from the config", async () => {
  const root = repo({ "a.md": page("a", "Hi.\n", { audience: "staff" }) });
  const { code } = await run(root, {
    config: { ...staffConfig, secretEnv: "OTHER_SECRET", siteUrl: `${url}/` },
    env: { OTHER_SECRET: SECRET },
  });
  expect(code).toBe(0);
  expect(received[0]).toMatchObject({
    path: "/other/release",
    secret: SECRET,
  });
});

test("exits 1 and prints every error on a 400, and never prints the secret", async () => {
  answer = () =>
    Response.json(
      { ok: false, errors: ["articles/a.md: first", `second ${SECRET}`] },
      { status: 400 },
    );
  const { code, output } = await run(repo({ "a.md": page("a") }));
  expect(code).toBe(1);
  expect(output).toContain("400");
  expect(output).toContain("articles/a.md: first");
  expect(output).toContain("second ");
  expect(output).not.toContain(SECRET);
});

test("errors show the line in the file, not in the body", async () => {
  const a = page("a", "One.\n\nTwo.\n\nThree wrong.\n");
  const index = page("", "Wrong.\n", { category: "" });
  answer = () =>
    Response.json(
      {
        ok: false,
        errors: [
          "articles/a.md:5: not allowed: 3:4",
          "articles/index.md:1: not allowed",
          "articles/unknown.md:7: not allowed",
          "version: too low",
        ],
      },
      { status: 400 },
    );
  const { output } = await run(repo({ "a.md": a, "index.md": index }));
  expect(output.split("\n")).toEqual(
    expect.arrayContaining([
      `articles/a.md:${lineWith(a, "Three wrong")}: not allowed: 3:4`,
      `articles/index.md:${lineWith(index, "Wrong.")}: not allowed`,
      "articles/unknown.md:7: not allowed",
      "version: too low",
    ]),
  );
});

test.each([
  [
    "a lower version",
    409,
    () =>
      Response.json(
        { ok: false, errors: ["1.2.3 is lower than 1.3.0"] },
        { status: 409 },
      ),
    "1.2.3 is lower than 1.3.0",
  ],
  [
    "a wrong secret",
    401,
    () => new Response(`bad ${SECRET}`, { status: 401 }),
    "401",
  ],
  [
    "a set that is too big",
    413,
    () => new Response("too big", { status: 413 }),
    "too big",
  ],
  ["a server error", 500, () => new Response("", { status: 500 }), "500"],
  [
    "a redirect, which isn't followed",
    302,
    () =>
      new Response("", { status: 302, headers: { location: "/elsewhere" } }),
    "302",
  ],
  [
    "a 200 that isn't the release's answer",
    200,
    () => new Response("<html>"),
    "200",
  ],
])("exits 1 on %s (%i)", async (_, _status, respond, shown) => {
  answer = respond;
  const { code, output } = await run(repo({ "a.md": page("a") }));
  expect(code).toBe(1);
  expect(output).toContain(shown);
  expect(output).not.toContain(SECRET);
  expect(received).toHaveLength(1);
});

test("spaces and line breaks around the secret aren't part of it", async () => {
  answer = () => new Response(`no ${SECRET}.`, { status: 401 });
  const { output } = await run(repo({ "a.md": page("a") }), {
    env: { TEST_RELEASE_SECRET: ` ${SECRET}\n`, DOCS_RELEASE_URL: url },
  });
  expect(received[0]?.secret).toBe(SECRET);
  expect(output).not.toContain(SECRET);
  const blank = await run(repo({ "a.md": page("a") }), {
    env: { TEST_RELEASE_SECRET: " \n", DOCS_RELEASE_URL: url },
  });
  expect(blank.output).toContain("TEST_RELEASE_SECRET isn't set");
});

test("a long answer is cut without leaving part of the secret", async () => {
  answer = () => new Response(`${"x".repeat(190)}${SECRET}`, { status: 500 });
  const { output } = await run(repo({ "a.md": page("a") }));
  expect(output).not.toContain(SECRET.slice(0, 8));
});

test("exits 1 when nothing answers", async () => {
  const { code, output } = await run(repo({ "a.md": page("a") }), {
    env: {
      TEST_RELEASE_SECRET: SECRET,
      DOCS_RELEASE_URL: "http://127.0.0.1:1",
    },
  });
  expect(code).toBe(1);
  expect(output).toContain("http://127.0.0.1:1/docs/release");
  expect(output).not.toContain(SECRET);
});

test("without the secret it exits 1, names the variable and sends nothing", async () => {
  const { code, output } = await run(repo({ "a.md": page("a") }), {
    env: { DOCS_RELEASE_URL: url },
  });
  expect(code).toBe(1);
  expect(output).toContain("TEST_RELEASE_SECRET");
  expect(received).toEqual([]);
});

test("an empty set, or one with a problem, isn't sent", async () => {
  const empty = await run(repo({}));
  expect(empty.code).toBe(1);
  expect(empty.output).toContain("no articles");
  const wrong = await run(repo({ "a.md": page("a", "[x](gone.md)\n") }));
  expect(wrong.code).toBe(1);
  expect(wrong.output).toContain("the link gone.md leads to no article");
  expect(received).toEqual([]);
});

test("a dry run sends nothing and needs no secret", async () => {
  const { code, output } = await run(repo({ "a.md": page("a") }), {
    dryRun: true,
    env: { DOCS_RELEASE_URL: url },
  });
  expect(code).toBe(0);
  expect(output).toContain("1.2.3");
  expect(output).toContain(`${url}/docs/release`);
  expect(received).toEqual([]);
});
