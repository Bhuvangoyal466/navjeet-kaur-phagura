// Shared build-time SEO policy: no fake production domain, no indexing until
// the owner explicitly enables it, and never index preview builds or /start.
export function resolveSeoSettings({
  siteUrl = "",
  enableIndexing = "",
  deploymentEnvironment = "",
  development = false,
} = {}) {
  let origin = "";
  try {
    const url = new URL(typeof siteUrl === "string" ? siteUrl.trim() : "");
    if (url.protocol === "https:" && !url.username && !url.password &&
        url.pathname === "/" && !url.search && !url.hash &&
        !/(^|\.)localhost$|placeholder/i.test(url.hostname)) {
      origin = url.origin;
    }
  } catch { /* no configured domain */ }

  const preview = !!deploymentEnvironment && deploymentEnvironment !== "production";
  return { origin, indexing: Boolean(origin && enableIndexing === "true" && !preview && !development) };
}

export function pageSeo(settings, pathname, { noindex = false } = {}) {
  const path = pathname === "/start" ? "/start/" : pathname;
  const canonical = settings.origin ? new URL(path, settings.origin).href : "";
  const indexable = settings.indexing && !noindex && path === "/";
  return {
    canonical,
    image: settings.origin ? new URL("/og-image.jpg", settings.origin).href : "",
    robots: indexable ? "index, follow, max-image-preview:large" : "noindex, follow",
    indexable,
  };
}

export function robotsText(settings) {
  // Allow crawlers to read the HTML noindex directive. Only advertise a sitemap
  // after explicit production indexing approval.
  return `User-agent: *\nAllow: /\n${settings.indexing ? `Sitemap: ${settings.origin}/sitemap-index.xml\n` : ""}`;
}

export function buildStructuredData({ settings, seo, title, description, site, faq = [] }) {
  if (!seo.indexable || !settings.origin || !seo.canonical) return null;
  const root = `${settings.origin}/`;
  const personId = `${root}#person`;
  const websiteId = `${root}#website`;
  const pageId = `${seo.canonical}#webpage`;
  const graph = [
    { "@type": "Person", "@id": personId, name: site.name, url: root, sameAs: [site.instagram.url, site.linkedin.url] },
    { "@type": "WebSite", "@id": websiteId, url: root, name: site.brand, inLanguage: "en-CA", publisher: { "@id": personId } },
    { "@type": faq.length ? ["WebPage", "FAQPage"] : "WebPage", "@id": pageId,
      url: seo.canonical, name: title, description, isPartOf: { "@id": websiteId },
      about: { "@id": personId }, inLanguage: "en-CA",
      ...(faq.length ? { mainEntity: faq.map(([q, a]) => ({
        "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a },
      })) } : {}),
    },
  ];
  return { "@context": "https://schema.org", "@graph": graph };
}

export function safeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
