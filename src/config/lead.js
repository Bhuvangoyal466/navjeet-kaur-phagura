// Shared between the form renderer and browser validation.
export const leadInterests = [
  "Protecting my family",
  "Saving for my kids (RESP)",
  "Saving on taxes (TFSA, RRSP, FHSA)",
  "Building long-term wealth",
  "Protecting my business",
  "Just exploring",
];

export const leadFields = ["firstName", "email", "phone", "interest"];
export const leadEndpoint = "https://api.web3forms.com/submit";

export function isConfiguredKey(value) {
  return typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value.trim());
}

export function normalizePhone(value) {
  const input = String(value ?? "").trim();
  if (!/^[+\d\s().-]+$/.test(input)) return null;
  const digits = input.replace(/\D/g, "");
  if (input.includes("+") && (!input.startsWith("+1") || (input.match(/\+/g) || []).length !== 1 || digits.length !== 11)) return null;
  if (digits.length === 10) return "+1" + digits;
  if (digits.length === 11 && digits.startsWith("1")) return "+" + digits;
  return null;
}

export function validateLeadField(field, rawValue) {
  const value = String(rawValue ?? "").trim();
  if (!value) return "This field is required.";
  switch (field) {
    case "firstName":
      return value.length <= 60 ? "" : "Please enter a name of 60 characters or fewer.";
    case "email":
      return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? "" : "Please enter a valid email address.";
    case "phone":
      return normalizePhone(value) ? "" : "Please enter a 10-digit Canadian or US number, with or without +1.";
    case "interest":
      return leadInterests.includes(value) ? "" : "Please choose an area of interest.";
    default:
      return "Invalid field.";
  }
}

// Keep page attribution limited to non-sensitive, expected marketing parameters.
// Never send a complete URL, arbitrary query parameters, or booking PII.
export function appendLeadAttribution(data, url) {
  const current = new URL(url);
  data.set("pagePath", current.pathname);
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "src"]) {
    const value = current.searchParams.get(key);
    if (value && /^[\w .-]{1,80}$/.test(value)) data.set(key, value);
  }
}

export async function sendLead(data, { fetcher = fetch, timeoutMs = 12000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher(leadEndpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || result?.success !== true) throw new Error("Submission not confirmed");
    return result;
  } finally {
    clearTimeout(timer);
  }
}
