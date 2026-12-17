import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import { loadEnv } from "vite";
import { resolveSeoSettings } from "./src/config/seo.js";

const mode = process.env.NODE_ENV || "production";
const env = loadEnv(mode, process.cwd(), "PUBLIC_");
const seo = resolveSeoSettings({
  siteUrl: env.PUBLIC_SITE_URL,
  enableIndexing: env.PUBLIC_ENABLE_INDEXING,
  deploymentEnvironment: process.env.VERCEL_ENV,
  development: mode === "development",
});

export default defineConfig({
  site: seo.origin || undefined,
  trailingSlash: "ignore",
  integrations: [
    tailwind(),
    ...(seo.indexing ? [sitemap({ filter: (page) => new URL(page).pathname === "/" })] : []),
  ],
});
