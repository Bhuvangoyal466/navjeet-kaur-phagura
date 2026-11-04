import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import { site } from "./src/config/site.js";

export default defineConfig({
  integrations: [tailwind(), sitemap()],
  site: site.siteUrl.includes("PLACEHOLDER") ? "https://example.com" : site.siteUrl
});