import test from "node:test";
import assert from "node:assert/strict";
import { resolveSeoSettings, pageSeo, robotsText, buildStructuredData, safeJsonLd } from "../src/config/seo.js";

const origin = "https://beyond-finance.test";
const enabled = resolveSeoSettings({ siteUrl: origin, enableIndexing: "true", deploymentEnvironment: "production" });

test("default and invalid configuration stays noindex and has no placeholder canonical", () => {
  for (const siteUrl of ["", "https://PLACEHOLDER-DOMAIN.com", "http://example.com", "https://test.example.com/foo", "https://user:pass@test.example.com", "https://test.example.com/?query=1"]) {
    const settings = resolveSeoSettings({ siteUrl, enableIndexing: "true" });
    assert.equal(settings.origin, "");
    assert.equal(pageSeo(settings, "/").robots, "noindex, follow");
    assert.equal(pageSeo(settings, "/").canonical, "");
    assert.ok(!robotsText(settings).includes("Sitemap"));
  }
});

test("configured domain still requires explicit indexing approval", () => {
  assert.equal(resolveSeoSettings({ siteUrl: origin }).indexing, false);
  for (const deploymentEnvironment of ["preview", "development"]) {
    assert.equal(resolveSeoSettings({ siteUrl: origin, enableIndexing:"true", deploymentEnvironment }).indexing, false);
  }
  assert.equal(resolveSeoSettings({ siteUrl: origin, enableIndexing:"true", development:true }).indexing, false);
  assert.equal(enabled.indexing, true);
});

test("homepage is indexable while campaign page stays noindex with matching canonical convention", () => {
  const home = pageSeo(enabled, "/");
  const landing = pageSeo(enabled, "/start", { noindex: true });
  assert.equal(home.canonical, origin + "/");
  assert.equal(home.indexable, true);
  assert.equal(landing.canonical, origin + "/start/");
  assert.equal(landing.indexable, false);
  assert.equal(pageSeo(enabled,"/start/").indexable, false);
  assert.equal(home.image, origin + "/og-image.jpg");
  assert.match(robotsText(enabled), /Sitemap: https:\/\/beyond-finance\.test\/sitemap-index\.xml/);
  assert.match(robotsText({ origin:"", indexing:false }), /Allow: \//);
});

test("structured data is linked, based on visible FAQ and excludes unverified ratings/claims", () => {
  const site = { name:"Test Name", brand:"Test Brand", instagram:{url:"https://example.com/instagram"}, linkedin:{url:"https://example.com/linkedin"} };
  const faq = [["Question?", "Answer."]];
  const schema=buildStructuredData({settings:enabled, seo:pageSeo(enabled,"/"),title:"Home",description:"Description",site,faq});
  assert.equal(schema["@graph"].length,3);
  assert.deepEqual(schema["@graph"][2].mainEntity,[{"@type":"Question",name:"Question?",acceptedAnswer:{"@type":"Answer",text:"Answer."}}]);
  assert.ok(!JSON.stringify(schema).includes("aggregateRating"));
  assert.equal(buildStructuredData({settings:enabled,seo:pageSeo(enabled,"/start/"),title:"Landing",description:"Description",site}),null);
  assert.ok(!safeJsonLd({text:"</script>"}).includes("<"));
});
