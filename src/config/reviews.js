// Only add authentic testimonials after the owner confirms written consent,
// accuracy, attribution, and permission under applicable firm requirements.
// Keep private permission records off GitHub. Do not add sample client quotes.
//
// An approved entry uses:
// { name: string, text: string, approvedForPublication: true,
//   role?: string, rating?: integer (1–5), source?: string, sourceUrl?: string }
// A rating is optional and must be supplied by the actual reviewer.
export const reviews = [];

const trimmed = (value) => typeof value === "string" ? value.trim() : "";

function safeSourceUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

export function getPublishedReviews(entries = reviews) {
  if (!Array.isArray(entries)) return [];
  const published = [];
  const seen = new Set();

  for (const entry of entries) {
    if (!entry || entry.approvedForPublication !== true) continue;
    const name = trimmed(entry.name);
    const text = trimmed(entry.text);
    if (!name || !text) continue;
    const identity = JSON.stringify([name.toLowerCase(), text]);
    if (seen.has(identity)) continue;
    seen.add(identity);

    const rating = Number.isInteger(entry.rating) && entry.rating >= 1 && entry.rating <= 5
      ? entry.rating : null;
    published.push({
      name,
      text,
      role: trimmed(entry.role),
      rating,
      source: trimmed(entry.source),
      sourceUrl: safeSourceUrl(entry.sourceUrl),
    });
  }
  return published;
}
