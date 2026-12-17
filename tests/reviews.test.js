import test from "node:test";
import assert from "node:assert/strict";
import { getPublishedReviews, reviews } from "../src/config/reviews.js";

const make = (extra = {}) => ({ name: "Test reviewer", text: "Test quote used only in unit tests", approvedForPublication: true, ...extra });

test("production review configuration defaults to an honest empty state", () => {
  assert.deepEqual(reviews, []);
  assert.deepEqual(getPublishedReviews(), []);
});

test("unapproved, invalid, missing or non-Boolean approval does not publish", () => {
  assert.deepEqual(getPublishedReviews([
    null, {}, make({ approvedForPublication: false }),
    make({ approvedForPublication: "true" }), make({ approvedForPublication: undefined }),
    make({ name: "" }), make({ text: " " }),
  ]), []);
});

test("explicitly approved entries are normalized and duplicate quotes removed", () => {
  const result = getPublishedReviews([make({ name: " Test reviewer ", source: " Public source ", role: " Test role " }), make()]);
  assert.equal(result.length, 1);
  assert.equal(result[0].name, "Test reviewer");
  assert.equal(result[0].role, "Test role");
  assert.equal(result[0].source, "Public source");
});

test("ratings are not fabricated and only actual integer ratings within range are accepted", () => {
  for (const rating of [undefined, 0, 6, "5", 3.5]) assert.equal(getPublishedReviews([make({ rating })])[0].rating, null);
  assert.equal(getPublishedReviews([make({ rating: 4 })])[0].rating, 4);
});

test("original review links must be HTTPS and must not contain credentials", () => {
  for (const sourceUrl of ["javascript:alert(1)", "http://example.com", "https://user:pass@example.com", "not a URL"]) {
    assert.equal(getPublishedReviews([make({ sourceUrl })])[0].sourceUrl, "");
  }
  assert.equal(getPublishedReviews([make({ sourceUrl: "https://example.com/reviews" })])[0].sourceUrl, "https://example.com/reviews");
});
