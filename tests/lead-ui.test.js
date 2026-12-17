import test from "node:test";
import assert from "node:assert/strict";
import { leadInterests } from "../src/config/lead.js";

// Minimal DOM test doubles for the actual browser coordinator. The live
// service is deliberately mocked, so running tests never sends an email.
function element({ value = "", hidden = false, checked = false } = {}) {
  const attributes = new Map();
  const listeners = new Map();
  const classes = new Set(hidden ? ["hidden"] : []);
  return {
    value, checked, textContent: "", disabled: false, focused: false,
    classList: { add: (x) => classes.add(x), remove: (x) => classes.delete(x), contains: (x) => classes.has(x) },
    addEventListener: (event, fn) => listeners.set(event, fn),
    async emit(event, payload = {}) { return listeners.get(event)?.(payload); },
    setAttribute: (key, value) => attributes.set(key, value),
    getAttribute: (key) => attributes.get(key) ?? null,
    removeAttribute: (key) => attributes.delete(key),
    focus() { this.focused = true; },
  };
}

function makeForm() {
  const fields = Object.fromEntries(["firstName", "email", "phone", "interest", "website", "botcheck"].map(name => [name, element()]));
  const entry = element(), success = element({ hidden: true }), title = element(), error = element({ hidden: true }), button = element();
  const fieldErrors = Object.fromEntries(Object.keys(fields).map(name => [name, element()]));
  button.textContent = "Request my free checklist";
  button.disabled = true;
  const card = { querySelector: (selector) => ({ "[data-lead-entry]": entry, "[data-lead-success]": success, "[data-lead-success-title]": title })[selector] };
  const form = Object.assign(element(), {
    elements: { namedItem: name => fields[name] },
    closest: () => card,
    querySelector: selector => ({ "[data-lead-error]": error, "[data-lead-submit]": button })[selector] ?? fieldErrors[selector.match(/"(.+?)"/)?.[1]],
    reset() { for (const field of Object.values(fields)) field.value = ""; },
  });
  return { form, fields, entry, success, title, error, button, fieldErrors };
}

test("shared form coordinator validates, prevents spam/duplicate submits, retries and confirms", async () => {
  const home = makeForm(), landing = makeForm();
  const originals = { document: globalThis.document, window: globalThis.window, fetch: globalThis.fetch, FormData: globalThis.FormData };
  const NativeFormData = globalThis.FormData;
  let calls = 0, mode = "failure";
  let release;
  try {
    globalThis.document = { querySelectorAll: () => [home.form, landing.form] };
    globalThis.window = { location: { href: "https://example.com/start/?utm_source=instagram" } };
    globalThis.FormData = class extends NativeFormData {
      constructor(form) {
        super();
        if (form) for (const key of ["firstName", "email", "phone", "interest", "website"]) this.set(key, form.elements.namedItem(key).value);
      }
    };
    globalThis.fetch = async (_url, options) => {
      calls++;
      assert.equal(options.body.get("phone"), "+16045550123");
      assert.equal(options.body.get("replyto"), "visitor@example.com");
      assert.equal(options.body.has("website"), false);
      if (mode === "pending") await new Promise(resolve => { release = resolve; });
      return { ok: mode !== "failure", json: async () => ({ success: mode !== "failure" }) };
    };
    await import("../src/scripts/form.js");
    assert.equal(home.button.disabled, false);
    assert.equal(landing.button.disabled, false);
    const submit = (target) => target.form.emit("submit", { preventDefault() {} });
    await submit(home);
    assert.equal(calls, 0);
    assert.equal(home.fields.firstName.focused, true);
    for (const field of ["firstName", "email", "phone", "interest"]) assert.equal(home.fields[field].getAttribute("aria-invalid"), "true");
    const fill = target => {
      target.fields.firstName.value = " Demo Visitor ";
      target.fields.email.value = "visitor@example.com";
      target.fields.phone.value = "+1 (604) 555-0123";
      target.fields.interest.value = leadInterests[0];
    };
    fill(home); home.fields.website.value = "spam";
    await submit(home);
    assert.equal(calls, 0);
    home.fields.website.value = "";
    await submit(home);
    assert.equal(calls, 1);
    assert.equal(home.error.classList.contains("hidden"), false);
    assert.equal(home.button.disabled, false);
    assert.equal(home.fields.firstName.value, " Demo Visitor ");
    mode = "pending";
    const pending = submit(home);
    assert.equal(home.button.disabled, true);
    assert.equal(home.form.getAttribute("aria-busy"), "true");
    await submit(home);
    assert.equal(calls, 2);
    release();
    await pending;
    assert.equal(home.entry.classList.contains("hidden"), true);
    assert.equal(home.success.classList.contains("hidden"), false);
    assert.equal(home.title.textContent, "Thank you, Demo Visitor!");
    assert.equal(home.success.focused, true);
    assert.equal(home.form.getAttribute("aria-busy"), null);
    assert.equal(home.fields.firstName.value, "");
    assert.equal(landing.success.classList.contains("hidden"), true);
    fill(landing);
    mode = "success";
    await submit(landing);
    assert.equal(calls, 3);
    assert.equal(landing.success.classList.contains("hidden"), false);
    assert.equal(globalThis.window.location.href, "https://example.com/start/?utm_source=instagram");
  } finally {
    for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
