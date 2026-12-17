import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

for (const page of ["index.html", "start/index.html"]) {
  const html = readFileSync(join("dist", page), "utf8");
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
for (const filename of assets.filter(file => file.endsWith(".css"))) {
  const css = readFileSync(join("dist/_astro", filename), "utf8");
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
