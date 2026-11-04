import { site } from "../config/site.js";

const form = document.querySelector("#lead-form");

if (form) {
    const fields = ["firstName", "email", "phone", "interest"];
    const errorFor = (id) => document.querySelector(`#${id}-error`);

    const setError = (id, message) => {
        const input = document.getElementById(id);
        const error = errorFor(id);
        if (error) error.textContent = message;
        input?.setAttribute("aria-invalid", message ? "true" : "false");
    };

    const validate = (id) => {
        const input = document.getElementById(id);
        const value = input?.value.trim() || "";
        let message = "";
        if (!value) message = "This field is required.";
        else if (id === "firstName" && value.length > 60)
            message = "Please enter a name under 60 characters.";
        else if (id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
            message = "Please enter a valid email address.";
        else if (id === "phone" && value.replace(/\D/g, "").length !== 10)
            message = "Please enter a 10-digit mobile number.";
        setError(id, message);
        return !message;
    };

    fields.forEach((id) =>
        document
            .getElementById(id)
            ?.addEventListener("blur", () => validate(id)),
    );

    const phone = document.getElementById("phone");
    phone?.addEventListener("input", () => {
        const digits = phone.value.replace(/\D/g, "").slice(0, 10);
        if (digits.length === 10)
            phone.value = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const invalid = fields.filter((id) => !validate(id));
        if (invalid.length) {
            document.getElementById(invalid[0])?.focus();
            return;
        }
        if (document.getElementById("website")?.value) return; // honeypot

        const button = document.getElementById("lead-submit");
        const error = document.getElementById("lead-error");
        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = "Sending…";
        error?.classList.add("hidden");

        const data = new FormData(form); // includes access_key, subject, from_name
        data.set("replyto", data.get("email"));
        data.set("pageUrl", window.location.href);
        const qs = new URLSearchParams(window.location.search);
        [
            "utm_source",
            "utm_medium",
            "utm_campaign",
            "utm_content",
            "src",
        ].forEach((key) => data.set(key, qs.get(key) || ""));

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { Accept: "application/json" },
                body: data,
            });
            const result = await response.json();
            if (!response.ok || result.success !== true) {
                throw new Error(result.message || "Submission failed");
            }

            document.getElementById("lead-form-wrap")?.classList.add("hidden");
            document.getElementById("lead-success")?.classList.remove("hidden");
            document.getElementById("success-title").textContent =
                `You're in, ${data.get("firstName")}!`;

            const booking = new URL(site.booking.url);
            booking.searchParams.set("name", data.get("firstName"));
            booking.searchParams.set("email", data.get("email"));
            document.getElementById("book-prefilled").href = booking.toString();

            if (site.metaPixelId && window.fbq) window.fbq("track", "Lead");
            if (site.analyticsId && window.gtag)
                window.gtag("event", "generate_lead");
        } catch (err) {
            console.error(err);
            error?.classList.remove("hidden");
            button.disabled = false;
            button.textContent = originalText;
        }
    });
}
