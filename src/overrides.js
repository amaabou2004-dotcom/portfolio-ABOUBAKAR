import { CONTACT_CONFIG } from "./content.js";
import { STR, applyLang, getLang } from "./i18n.js";

// Charge les modifications faites dans l'espace admin (table site_content)
// et les applique au site public : textes FR/EN, coordonnées, liens projets.
// En cas d'échec ou de délai dépassé, le contenu intégré au code est conservé.

const TIMEOUT_MS = 2500;
let cachePromise = null;

async function fetchOverrides() {
  if (typeof fetch !== "function") return {};
  if (!CONTACT_CONFIG.supabaseUrl || !CONTACT_CONFIG.supabaseAnonKey) return {};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const base = String(CONTACT_CONFIG.supabaseUrl).replace(/\/+$/, "");
    const response = await fetch(`${base}/rest/v1/site_content?select=key,value`, {
      headers: {
        apikey: CONTACT_CONFIG.supabaseAnonKey,
        Authorization: `Bearer ${CONTACT_CONFIG.supabaseAnonKey}`,
      },
      signal: controller.signal,
    });
    if (!response.ok) return {};
    const rows = await response.json();
    const map = {};
    if (Array.isArray(rows)) {
      for (const row of rows) {
        if (row && typeof row.key === "string") {
          map[row.key] = row.value && typeof row.value === "object" ? row.value : {};
        }
      }
    }
    return map;
  } catch {
    return {};
  } finally {
    clearTimeout(timer);
  }
}

function applyOverrides(map) {
  let changed = false;

  const i18nOverrides = map.i18n_overrides || {};
  for (const lang of ["fr", "en"]) {
    const overrides = i18nOverrides[lang];
    if (!overrides || typeof overrides !== "object" || !STR[lang]) continue;
    for (const [key, value] of Object.entries(overrides)) {
      if (typeof value === "string" && key in STR[lang]) {
        STR[lang][key] = value;
        changed = true;
      }
    }
  }

  const contact = map.contact_config || {};
  for (const field of ["email", "whatsapp", "github", "linkedin"]) {
    const value = contact[field];
    if (typeof value === "string" && value.trim()) {
      CONTACT_CONFIG[field] = value.trim();
      changed = true;
    }
  }

  const projectLinks = map.project_links || {};
  document.querySelectorAll("[data-project-url]").forEach((link) => {
    const key = link.getAttribute("data-project-url");
    const url = projectLinks[key];
    if (typeof url === "string" && /^https?:\/\//i.test(url.trim())) {
      link.href = url.trim();
    }
  });

  if (changed) {
    applyLang(getLang());
  }
}

export function getSiteOverrides() {
  if (!cachePromise) {
    cachePromise = fetchOverrides().then((map) => {
      try {
        applyOverrides(map);
      } catch {
        // Le contenu intégré reste valide si une modification est illisible.
      }
      return map;
    });
  }
  return cachePromise;
}

export function initOverrides() {
  getSiteOverrides();
}
