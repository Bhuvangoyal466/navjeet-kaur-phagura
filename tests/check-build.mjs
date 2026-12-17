import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { site } from "../src/config/site.js";

for (const page of ["index.html", "start/index.html"]) {
  const html = readFileSync(join("dist", page), "utf8");
  assert.ok(!/watch your inbox|watch for a follow-up by email|checklist (?:was|has been) (?:sent|emailed)/i.test(html),
    "Do not claim automatic visitor email delivery");
  if (page === "start/index.html") {
    assert.ok(html.includes("Your checklist request has been received."), "Lead confirmation should acknowledge receipt only");
    assert.ok(html.includes("processed through Web3Forms"), "Form must disclose the submission provider");
  }
  assert.ok(!/fonts\.googleapis\.com|cdnjs\.cloudflare\.com/.test(html), "Remote font load");
  assert.ok(html.includes("site-icon"), "No inline icons rendered");
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map(([tag]) => tag);
  assert.ok(images.length >= 2);
  for (const tag of images) {
    const src = tag.match(/\bsrc="([^"]+)"/)?.[1];
    assert.ok(src?.startsWith("/_astro/") && src.endsWith(".webp"), "Image must be a local optimized WebP");
    assert.ok(/\bwidth="\d+"/.test(tag) && /\bheight="\d+"/.test(tag), "Missing intrinsic dimensions");
    assert.ok(statSync(join("dist", src)).size > 0, "Image missing");
    const srcset = tag.match(/\bsrcset="([^"]+)"/)?.[1];
    if (srcset) for (const candidate of srcset.split(",")) {
      assert.ok(existsSync(join("dist", candidate.trim().split(/\s+/)[0])), "Missing responsive size");
    }
  }
  if (page === "index.html") assert.ok(images.some(tag => tag.includes('fetchpriority="high"') && tag.includes("srcset=")), "Hero priority/srcset missing");
  assert.ok(images.some(tag => tag.includes('loading="lazy"')), "Missing lazy images");
  console.log(`${page}: ${images.length} optimized images and local SVG icons verified`);
}

const assets = readdirSync("dist/_astro");
let builtCss = "";
for (const filename of assets.filter(file => file.endsWith(".css"))) {
  const css = readFileSync(join("dist/_astro", filename), "utf8");
  builtCss += css;
  assert.ok(!/fonts\.googleapis\.com|cdnjs\.cloudflare\.com/.test(css), "Remote CSS font load");
  for (const [, raw] of css.matchAll(/url\(([^)]+\.woff2)["']?\)/g)) {
    const url = raw.replace(/^["']/, "");
    assert.ok(existsSync(url.startsWith("/") ? join("dist", url) : join("dist/_astro", url)), "Local font missing");
  }
}
assert.ok(assets.some(f => /inter.*\.woff2$/.test(f)));
assert.ok(assets.some(f => /cormorant.*\.woff2$/.test(f)));
assert.ok(!assets.some(f => f.endsWith(".woff")));
console.log("Local WOFF2 fonts verified; no legacy icon/font CDN dependency");
assert.match(builtCss, /animation:marquee-scroll[^;{}]*linear infinite/, "Marquee must animate continuously");
assert.match(builtCss, /translate(?:X)?\(-50%\)/, "Marquee must loop exactly one of the two groups");
assert.match(builtCss, /animation-play-state:paused/, "Marquee pause control needs CSS support");
assert.match(builtCss, /prefers-reduced-motion/, "Motion preference support missing");
assert.match(builtCss, /reveal-pending/, "Scroll reveal styles missing");

// Static smoke checks complement (not replace) real-browser interaction testing.
const expectedIndexing = process.argv.find(arg => arg.startsWith("--expect-indexing="))?.split("=")[1];
const expectedForms = process.argv.find(arg => arg.startsWith("--expect-forms="))?.split("=")[1];

// The generated Astro output has standard HTML attributes; verify only the
// elements relevant to static integrity. No arbitrary webpage HTML is parsed.
function tags(html) {
  const scrubbed = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, match => match.slice(0, match.indexOf(">") + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
  return [...scrubbed.matchAll(/<([a-zA-Z][\w:-]*)(\s[^<>]*?)?\s*\/?>/g)].map(([, name, rest = ""]) => {
    const attrs = Object.fromEntries([...rest.matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g)]
      .map(([, key, quoted, single, bare]) => [key, quoted ?? single ?? bare ?? ""]));
    return { name: name.toLowerCase(), attrs };
  });
}

function pageFile(path) {
  const clean = path.split(/[?#]/)[0].replace(/^\//, "");
  return clean === "" ? "index.html" : clean.endsWith("/") ? clean + "index.html" : clean.includes(".") ? clean : clean + "/index.html";
}

const routes = {
  "/": tags(readFileSync("dist/index.html", "utf8")),
  "/start/": tags(readFileSync("dist/start/index.html", "utf8")),
};
let indexed = false;
let canonicalOrigin = "";
for (const [route, nodes] of Object.entries(routes)) {
  const ids = nodes.map(node => node.attrs.id).filter(Boolean);
  const idSet = new Set(ids);
  assert.equal(idSet.size, ids.length, `${route}: duplicate IDs`);
  assert.equal(nodes.filter(node => node.name === "h1").length, 1, `${route}: expected one H1`);
  assert.ok(nodes.some(node => node.name === "main" && node.attrs.id === "main"), `${route}: main landmark missing`);
  assert.ok(nodes.some(node => node.name === "a" && node.attrs.href === "#main"), `${route}: skip link missing`);

  for (const { name, attrs } of nodes) {
    for (const field of ["for", "aria-controls", "aria-describedby", "aria-labelledby"]) {
      if (attrs[field]) for (const id of attrs[field].split(/\s+/)) assert.ok(idSet.has(id), `${route}: missing ${field} reference ${id}`);
    }
    if (name === "a") {
      const href = attrs.href;
      if (href?.startsWith("#")) assert.ok(idSet.has(href.slice(1)), `${route}: broken anchor ${href}`);
      if (href?.startsWith("/") && !href.startsWith("//")) {
        assert.ok(existsSync(join("dist", pageFile(href))), `${route}: broken local link ${href}`);
      }
      assert.ok(!/^javascript:/i.test(href || ""), `${route}: unsafe link`);
      if (attrs.target === "_blank") assert.match(attrs.rel || "", /\b(noopener|noreferrer)\b/, `${route}: unsafe new-tab link`);
    }
    for (const key of ["src", "href"]) {
      if (attrs[key]?.startsWith("/_astro/")) assert.ok(existsSync(join("dist", attrs[key])), `${route}: missing local asset`);
    }
  }
  const meta = (name) => nodes.find(node => node.name === "meta" && node.attrs.name === name)?.attrs.content;
  assert.ok(meta("description"), `${route}: missing description`);
  const robots = meta("robots");
  assert.ok(robots, `${route}: missing robots meta`);
  assert.ok(route !== "/start/" || robots.startsWith("noindex"), "Campaign landing page must remain noindex");

  const canonical = nodes.find(node => node.name === "link" && node.attrs.rel === "canonical")?.attrs.href;
  if (canonical) {
    const url = new URL(canonical);
    assert.equal(url.pathname, route);
    assert.equal(url.protocol, "https:");
    assert.ok(!url.hostname.includes("placeholder"));
    if (canonicalOrigin) assert.equal(url.origin, canonicalOrigin);
    canonicalOrigin = url.origin;
    assert.ok(nodes.some(node => node.name === "meta" && node.attrs.property === "og:image" && node.attrs.content === url.origin + "/og-image.jpg"));
  }
  if (route === "/") {
    indexed = robots.startsWith("index,");
    if (expectedIndexing) assert.equal(indexed, expectedIndexing === "on");
  }
  const forms = nodes.filter(node => node.name === "form" && "data-lead-form" in node.attrs);
  if (route === "/") {
    assert.ok(nodes.filter(node => node.name === "a" && node.attrs.href === site.booking.url).length >= 5, "Booking CTAs must remain direct");
    assert.equal(forms.length, 0, "Homepage must not collect checklist leads");
    assert.ok(nodes.filter(node => node.name === "a" && node.attrs.href === "/start/").length >= 3, "Checklist CTAs must link to landing page");
    assert.ok(!nodes.some(node => node.attrs.id === "rail-toggle"), "Old pin control must not return");
    assert.equal(nodes.filter(node => node.name === "a" && "data-nav-link" in node.attrs).length, 10, "Five navigation links in desktop and mobile menu");
    assert.equal(nodes.filter(node => node.attrs.class?.split(" ").includes("marquee-group")).length, 2, "Two identical marquee groups required");
    assert.ok(nodes.some(node => "data-marquee-toggle" in node.attrs));
  } else {
    assert.equal(forms.length, 1, "Landing page must always show its form");
    const configured = forms[0].attrs["data-configured"] === "true";
    if (expectedForms) assert.equal(configured, expectedForms === "available");
    const required = nodes.filter(node => ["input", "select"].includes(node.name) && "required" in node.attrs);
    assert.deepEqual(required.map(node => node.attrs.id.replace("landing-lead-", "")).sort(), ["email", "firstName", "interest", "phone"]);
    for (const { attrs } of required) {
      assert.ok(nodes.some(node => node.name === "label" && node.attrs.for === attrs.id), "Required field missing label");
      assert.equal(attrs.name, configured ? attrs.id.replace("landing-lead-", "") : undefined, "Preview fields must not transmit PII");
    }
    assert.equal(nodes.some(node => node.attrs.name === "access_key"), configured);
    assert.equal(nodes.some(node => "data-lead-unavailable" in node.attrs), !configured);
    assert.ok(nodes.some(node => node.name === "button" && "data-lead-submit" in node.attrs && "disabled" in node.attrs));
    assert.ok(!nodes.some(node => node.attrs.id === "side-nav"), "Standalone landing page must not use main nav");
  }
  console.log(`${route}: landmarks, navigation targets, accessibility ID references, local links and lead-form state verified`);
}

const robots = readFileSync("dist/robots.txt", "utf8");
assert.ok(robots.includes("Allow: /"));
assert.ok(existsSync("dist/og-image.jpg"));
assert.equal(existsSync("dist/sitemap-index.xml"), indexed);
if (indexed) {
  assert.ok(canonicalOrigin);
  assert.ok(robots.includes(canonicalOrigin + "/sitemap-index.xml"));
  const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
  assert.ok(sitemap.includes(canonicalOrigin + "/"));
  assert.ok(!sitemap.includes("/start/"));
} else assert.ok(!robots.includes("Sitemap:"));
console.log("Pre-launch/production indexing integrity and social preview asset verified");
