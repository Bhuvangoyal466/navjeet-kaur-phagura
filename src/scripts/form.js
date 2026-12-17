import { site } from "../config/site.js";
import {
  leadFields, validateLeadField, normalizePhone, appendLeadAttribution, sendLead,
} from "../config/lead.js";

for (const form of document.querySelectorAll("[data-lead-form]")) {
  if (form.dataset.configured !== "true") {
    form.addEventListener("submit", event => event.preventDefault());
    continue;
  }
  const card = form.closest("[data-lead-card]");
  const entry = card.querySelector("[data-lead-entry]");
  const success = card.querySelector("[data-lead-success]");
  const title = card.querySelector("[data-lead-success-title]");
  const error = form.querySelector("[data-lead-error]");
  const button = form.querySelector("[data-lead-submit]");
  const originalText = button.textContent;
  let pending = false;

  const inputFor = (field) => form.elements.namedItem(field);
  const validate = (field) => {
    const input = inputFor(field);
    const message = validateLeadField(field, input.value);
    form.querySelector(`[data-error-for="${field}"]`).textContent = message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    return !message;
  };

  for (const field of leadFields) {
    const input = inputFor(field);
    input.addEventListener("blur", () => validate(field));
    input.addEventListener(field === "interest" ? "change" : "input", () => {
      if (input.getAttribute("aria-invalid") === "true") validate(field);
    });
  }

  form.noValidate = true;
  button.disabled = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (pending) return;
    error.classList.add("hidden");

    const invalid = leadFields.filter((field) => !validate(field));
    if (invalid.length) {
      inputFor(invalid[0]).focus();
      return;
    }
    if (inputFor("website").value || inputFor("botcheck").checked) return;

    const data = new FormData(form);
    // Do not send the honeypot field or unnecessary personal information.
    data.delete("website");
    data.set("firstName", String(data.get("firstName")).trim());
    data.set("email", String(data.get("email")).trim());
    data.set("phone", normalizePhone(data.get("phone")));
    data.set("replyto", data.get("email"));
    appendLeadAttribution(data, window.location.href);

    pending = true;
    button.disabled = true;
    button.textContent = "Sending…";
    form.setAttribute("aria-busy", "true");

    try {
      await sendLead(data);
      title.textContent = `Thank you, ${data.get("firstName")}!`;
      entry.classList.add("hidden");
      success.classList.remove("hidden");
      form.reset();
      // Never redirect automatically or append visitor details to the Calendly URL.
      success.focus();
      if (site.metaPixelId && window.fbq) window.fbq("track", "Lead");
      if (site.analyticsId && window.gtag) window.gtag("event", "generate_lead");
    } catch {
      // A timeout can occur after delivery; only show a verified success response.
      error.classList.remove("hidden");
    } finally {
      pending = false;
      button.disabled = false;
      button.textContent = originalText;
      form.removeAttribute("aria-busy");
    }
  });
}
