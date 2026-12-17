import test from "node:test";
import assert from "node:assert/strict";
import { normalizePhone, validateLeadField, leadInterests, isConfiguredKey, appendLeadAttribution, sendLead, leadEndpoint } from "../src/config/lead.js";

test("all four lead fields are mandatory", () => {
  for (const field of ["firstName", "email", "phone", "interest"]) {
    assert.notEqual(validateLeadField(field, ""), "");
    assert.notEqual(validateLeadField(field, "  "), "");
  }
});

test("name, email and interest validation", () => {
  assert.equal(validateLeadField("firstName", "  Navjeet "), "");
  assert.notEqual(validateLeadField("firstName", "a".repeat(61)), "");
  assert.equal(validateLeadField("email", "visitor@example.com"), "");
  assert.notEqual(validateLeadField("email", "not-an-email"), "");
  assert.equal(validateLeadField("interest", leadInterests[0]), "");
  assert.notEqual(validateLeadField("interest", "invalid option"), "");
});

test("Canadian and US phone numbers support +1 and standard formatting", () => {
  for (const phone of ["6045550123", "(604) 555-0123", "+1 604 555 0123", "1-604-555-0123"]) {
    assert.equal(normalizePhone(phone), "+16045550123");
    assert.equal(validateLeadField("phone", phone), "");
  }
  for (const phone of ["123", "+44 12345678", "abc6045550123", "60455501234", "6045550123+"]) {
    assert.equal(normalizePhone(phone), null);
    assert.notEqual(validateLeadField("phone", phone), "");
  }
});

test("identifier must be configured and have provider's expected format", () => {
  assert.equal(isConfiguredKey(""), false);
  assert.equal(isConfiguredKey("not-a-key"), false);
  // Construct an intentionally non-live, all-zero identifier only for the test.
  assert.equal(isConfiguredKey(["00000000", "0000", "0000", "0000", "000000000000"].join("-")), true);
});

test("attribution does not transmit arbitrary query data or email", () => {
  const data = new FormData();
  appendLeadAttribution(data, "https://example.com/start?utm_source=instagram&email=visitor%40example.com&src=visitor%40example.com");
  assert.equal(data.get("pagePath"), "/start");
  assert.equal(data.get("utm_source"), "instagram");
  assert.equal(data.has("email"), false);
  assert.equal(data.has("src"), false);
});

test("transport succeeds only on an explicitly successful provider response", async () => {
  const data = new FormData();
  data.set("firstName", "Demo");
  const response = await sendLead(data, { fetcher: async (url, options) => {
    assert.equal(url, leadEndpoint);
    assert.equal(options.method, "POST");
    assert.equal(options.body, data);
    return { ok: true, json: async () => ({ success: true }) };
  }});
  assert.equal(response.success, true);
  await assert.rejects(sendLead(data, { fetcher: async () => ({ ok: true, json: async () => ({ success: false }) }) }));
  await assert.rejects(sendLead(data, { fetcher: async () => ({ ok: false, json: async () => ({ success: true }) }) }));
  await assert.rejects(sendLead(data, { fetcher: async () => { throw new Error("offline"); } }));
});

test("timeout aborts the request without falsely claiming success", async () => {
  await assert.rejects(sendLead(new FormData(), { timeoutMs: 10, fetcher: async (_url, { signal }) =>
    new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted")), { once: true }))
  }), /aborted/);
});
