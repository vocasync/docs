import type { DocsConfig } from "./scripts/article";

/** Where this repo's articles go, and what is checked in them. */
export const config: DocsConfig = {
  audience: "public",
  endpoint: "/docs/release",
  secretEnv: "DOCS_RELEASE_SECRET",
  siteUrl: "https://hooks.vocasync.io",
  copyRules: true,
};
