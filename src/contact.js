import { CONTACT_CONFIG } from "./content.js";
import { t as LT, getLang } from "./i18n.js";
import { isSupabaseConfigured, submitContactMessage } from "./supabase.js";
import { getSiteOverrides } from "./overrides.js";

const isBlankOrPlaceholder = (value) => {
  const text = String(value || "").trim();
  return !text || /^\[.*\]$/.test(text);
};

const isValidEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());

const isValidHttpUrl = (value) => {
  try {
    const url = new URL(String(value).trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

function buildContactLink(href, text, external = false) {
  const link = document.createElement("a");
  link.className = "contact-link";
  link.href = href;
  link.textContent = text;
  if (external) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function kindFromHref(href) {
  const value = String(href || "");
  if (value.startsWith("mailto:")) return "email";
  if (value.includes("wa.me")) return "whatsapp";
  if (value.includes("github.com")) return "github";
  if (value.includes("linkedin.com")) return "linkedin";
  return null;
}

// (Ré)affiche les coordonnées publiques. Idempotent : peut être rappelé
// après l'arrivée des modifications faites dans l'espace admin.
function renderContactLinks() {
  document.querySelectorAll(".contact-list li").forEach((item) => {
    const box = item.querySelector("div");
    if (!box) return;

    let slot = box.querySelector("[data-contact-value]");
    if (!slot) {
      const current = box.querySelector("a.contact-link");
      const kind = current ? kindFromHref(current.href) : null;
      if (!kind) return;
      slot = document.createElement("span");
      slot.className = "placeholder-value";
      slot.dataset.contactValue = kind;
      current.replaceWith(slot);
    }

    const kind = slot.dataset.contactValue;
    const value = String(CONTACT_CONFIG[kind] || "").trim();
    if (isBlankOrPlaceholder(value)) return;

    let link = null;
    if (kind === "email" && isValidEmail(value)) {
      link = buildContactLink(`mailto:${value}`, value);
    } else if (kind === "whatsapp") {
      const digits = value.replace(/[^\d]/g, "");
      if (digits.length >= 8) {
        link = buildContactLink(`https://wa.me/${digits}`, value, true);
      }
    } else if ((kind === "github" || kind === "linkedin") && isValidHttpUrl(value)) {
      const label = value
        .replace(/^https?:\/\/(www\.)?/, "")
        .replace(/\/$/, "");
      link = buildContactLink(value, label, true);
    }

    if (link) slot.replaceWith(link);
  });
}

function initContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;
  form.noValidate = true;

  const fields = {
    name: form.elements.namedItem("name"),
    email: form.elements.namedItem("email"),
    subject: form.elements.namedItem("subject"),
    message: form.elements.namedItem("message"),
  };
  const statusBox = document.querySelector("#form-status");
  const submitButton = document.querySelector("#submit-button");
  const copyButton = document.querySelector("#copy-message");
  const messageCount = document.querySelector("#message-count");

  const errors = {
    name: document.querySelector("#erreur-name"),
    email: document.querySelector("#erreur-email"),
    subject: document.querySelector("#erreur-subject"),
    message: document.querySelector("#erreur-message"),
  };

  const validators = {
    name: (value) => (value.trim().length >= 2 ? "" : LT("contact.errName")),
    email: (value) => (isValidEmail(value) ? "" : LT("contact.errEmail")),
    subject: (value) => (value.trim() ? "" : LT("contact.errSubject")),
    message: (value) =>
      value.trim().length >= 20 ? "" : LT("contact.errMessage"),
  };

  function validateField(key) {
    const field = fields[key];
    const errorText = validators[key](field.value);
    const errorSlot = errors[key];
    if (errorText) {
      field.setAttribute("aria-invalid", "true");
      if (errorSlot) errorSlot.textContent = errorText;
    } else {
      field.removeAttribute("aria-invalid");
      if (errorSlot) errorSlot.textContent = "";
    }
    return !errorText;
  }

  function showStatus(kind, text) {
    if (!statusBox) return;
    statusBox.hidden = false;
    statusBox.className = `form-status status-${kind}`;
    statusBox.textContent = text;
  }

  function updateCounter() {
    if (!messageCount) return;
    messageCount.textContent = `${fields.message.value.length} / 2000`;
  }
  updateCounter();

  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    field.addEventListener("blur", () => validateField(key));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validateField(key);
      if (key === "message") updateCounter();
    });
    if (field.tagName === "SELECT") {
      field.addEventListener("change", () => validateField(key));
    }
  });

  function composeMessage() {
    const subjectLabel =
      fields.subject.options[fields.subject.selectedIndex]?.text ||
      fields.subject.value;
    return [
      LT("contact.greeting"),
      "",
      fields.message.value.trim(),
      "",
      "—",
      `${LT("contact.nameLine")} ${fields.name.value.trim()}`,
      `${LT("contact.emailLine")} ${fields.email.value.trim()}`,
      `${LT("contact.subjectLine")} ${subjectLabel}`,
    ].join("\n");
  }

  async function copyMessage() {
    if (!fields.message.value.trim()) {
      showStatus("info", LT("contact.emptyMsg"));
      fields.message.focus();
      return false;
    }
    const text = composeMessage();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        const ok = document.execCommand("copy");
        helper.remove();
        if (!ok) throw new Error("copy-failed");
      }
      showStatus("success", LT("contact.copiedMsg"));
      const originalLabel = copyButton.textContent;
      copyButton.textContent = LT("contact.copiedBtn");
      setTimeout(() => {
        copyButton.textContent = originalLabel;
      }, 2200);
      return true;
    } catch {
      showStatus("error", LT("contact.copyFail"));
      return false;
    }
  }

  copyButton?.addEventListener("click", copyMessage);

  function resetAfterSend() {
    form.reset();
    Object.keys(fields).forEach((key) => {
      fields[key].removeAttribute("aria-invalid");
      if (errors[key]) errors[key].textContent = "";
    });
    updateCounter();
  }

  // Shared sending state (button busy + status), used by Supabase and by
  // the legacy formEndpoint fallback.
  async function sendWith(sendFn) {
    const labelSpan = submitButton?.querySelector("span");
    const originalLabel = labelSpan?.textContent;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
    }
    if (labelSpan) labelSpan.textContent = LT("contact.sending");
    showStatus("info", LT("contact.sendingWait"));

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    try {
      await sendFn(controller.signal);
      resetAfterSend();
      showStatus("success", LT("contact.sentOk"));
    } catch {
      showStatus("error", LT("contact.sendFail"));
    } finally {
      clearTimeout(timeoutId);
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
      }
      if (labelSpan && originalLabel) labelSpan.textContent = originalLabel;
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const results = Object.keys(fields).map(validateField);
    if (results.includes(false)) {
      showStatus("error", LT("contact.errFields"));
      const firstInvalid = Object.keys(fields).find(
        (key) => fields[key].getAttribute("aria-invalid") === "true",
      );
      if (firstInvalid) fields[firstInvalid].focus();
      return;
    }

    // Coordonnées et endpoint relus au moment de l'envoi (modifications admin).
    const formEndpoint =
      document.querySelector('meta[name="form-endpoint"]')?.content?.trim() ||
      String(CONTACT_CONFIG.formEndpoint || "").trim();
    const ownerEmail =
      !isBlankOrPlaceholder(CONTACT_CONFIG.email) && isValidEmail(CONTACT_CONFIG.email)
        ? String(CONTACT_CONFIG.email).trim()
        : "";

    // 1) Primary channel: save the message in the Supabase database.
    if (isSupabaseConfigured()) {
      const pageUrl =
        location.origin && location.origin !== "null"
          ? `${location.origin}${location.pathname}`
          : location.pathname;
      await sendWith((signal) =>
        submitContactMessage(
          {
            name: fields.name.value.trim(),
            email: fields.email.value.trim(),
            subject: fields.subject.value,
            message: fields.message.value.trim(),
            locale: getLang() === "en" ? "en" : "fr",
            page_url: pageUrl,
          },
          { signal },
        ),
      );
      return;
    }

    // 2) Legacy fallback: POST to a custom endpoint if one is configured.
    if (formEndpoint) {
      await sendWith((signal) =>
        fetch(formEndpoint, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
          signal,
        }).then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
        }),
      );
      return;
    }

    // 3) Last resort: open the visitor's email software, pre-filled.
    if (ownerEmail) {
      const subjectLabel =
        fields.subject.options[fields.subject.selectedIndex]?.text ||
        LT("contact.title");
      const mailto = `mailto:${ownerEmail}?subject=${encodeURIComponent(
        `[Portfolio] ${subjectLabel}`,
      )}&body=${encodeURIComponent(composeMessage())}`;
      window.location.href = mailto;
      showStatus("info", LT("contact.mailOpen"));
      return;
    }

    showStatus("info", LT("contact.directDisabled"));
    statusBox?.focus?.({ preventScroll: true });
  });
}

export function initContact() {
  renderContactLinks();
  initContactForm();
  // Quand les modifications admin arrivent, réafficher les coordonnées à jour.
  getSiteOverrides()
    .then(() => renderContactLinks())
    .catch(() => {});
}
