import { resolveSeoSettings, robotsText } from "../config/seo.js";

export function GET() {
  const settings = resolveSeoSettings({
    siteUrl: import.meta.env.PUBLIC_SITE_URL,
    enableIndexing: import.meta.env.PUBLIC_ENABLE_INDEXING,
    deploymentEnvironment: process.env.VERCEL_ENV,
    development: import.meta.env.DEV,
  });
  return new Response(robotsText(settings), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
