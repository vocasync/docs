/**
 * `bun run release` sends every article to the site, which stores the whole
 * set or refuses it. `--dry-run` says what would be sent and sends nothing.
 *
 * Environment: the secret, in the variable `docs.config.ts` names, and
 * optionally DOCS_RELEASE_URL, a server to use instead of `siteUrl`.
 */
import { parseArgs } from "node:util";
import { config as repoConfig } from "../docs.config";
import type { ArticleFile, DocsConfig } from "./article";
import { loadArticles, ROOT, toRelease } from "./bundle";
import { count, messageOf } from "./check";

export type ReleaseOptions = {
  config: DocsConfig;
  env: Record<string, string | undefined>;
  dryRun: boolean;
  print: (line: string) => void;
};

/** Sends the articles under `root`; answers the process's exit code. */
export async function release(
  root: string,
  { config, env, dryRun, print }: ReleaseOptions,
): Promise<number> {
  const secret = env[config.secretEnv]?.trim();
  // Whatever a server or an error says, the secret stays out of the log.
  const redact = (text: string) =>
    secret ? text.replaceAll(secret, "***") : text;
  const say = (line: string) => print(redact(line));
  const fail = (...lines: string[]) => {
    for (const line of lines) say(line);
    return 1;
  };

  const set = loadArticles(root, config);
  let body: ReturnType<typeof toRelease>;
  try {
    body = toRelease(root, set);
  } catch (error) {
    return fail(messageOf(error), "Nothing was sent.");
  }
  const total = count(body.articles.length, "article");
  if (body.articles.length === 0) {
    return fail("There are no articles to release. Nothing was sent.");
  }

  const server = (env.DOCS_RELEASE_URL || config.siteUrl).replace(/\/+$/, "");
  const url = `${server}${config.endpoint}`;
  if (dryRun) {
    say(`Would send ${body.version} (${total}) to ${url}. Nothing was sent.`);
    return 0;
  }
  if (!secret) {
    return fail(`${config.secretEnv} isn't set. Nothing was sent.`);
  }

  let response: Response;
  let text: string;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-docs-release-secret": secret,
      },
      body: JSON.stringify(body),
      // Following a redirect would send the secret to another address.
      redirect: "manual",
      signal: AbortSignal.timeout(60_000),
    });
    text = await response.text();
  } catch (error) {
    return fail(`${url} couldn't be reached: ${messageOf(error)}`);
  }

  const answer = parseAnswer(text);
  if (response.status === 200 && answer?.ok === true) {
    say(
      `Released ${answer.version}: ${count(Number(answer.articles), "article")}`,
    );
    return 0;
  }
  const errors = Array.isArray(answer?.errors) ? answer.errors.map(String) : [];
  return fail(
    `${url} answered ${response.status}, so ${body.version} isn't released:`,
    ...(errors.length > 0
      ? errors.map((error) => inFile(error, set.files))
      : [redact(text).slice(0, 200) || "(no explanation)"]),
  );
}

function parseAnswer(text: string): Record<string, unknown> | undefined {
  try {
    const answer: unknown = JSON.parse(text);
    return typeof answer === "object" && answer !== null
      ? (answer as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

/** The server counts lines in the body it was sent: count them in the file. */
function inFile(error: string, files: ArticleFile[]): string {
  const found = /^(articles\/\S+\.md):(\d+)(?=:)/.exec(error);
  const file = files.find((each) => each.file === found?.[1]);
  if (!found || !file) return error;
  const line = Number(found[2]) + file.bodyLine - 1;
  return `${file.file}:${line}${error.slice(found[0].length)}`;
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({
      options: { "dry-run": { type: "boolean", default: false } },
    });
    process.exitCode = await release(ROOT, {
      config: repoConfig,
      env: process.env,
      dryRun: values["dry-run"],
      print: (line) => console.log(line),
    });
  } catch (error) {
    console.error(messageOf(error));
    process.exitCode = 1;
  }
}
