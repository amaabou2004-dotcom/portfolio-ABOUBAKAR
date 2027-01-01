import { initTheme } from "./theme.js";
import { initI18n } from "./i18n.js";
import { createHud } from "./hud.js";
import { initContact } from "./contact.js";
import { initOverrides } from "./overrides.js";

initI18n();
initTheme();
createHud();
initContact();
initOverrides();

// Double-clic sur le logo -> espace admin (page protégée par mot de passe).
const brand = document.querySelector(".brand");
if (brand) {
  brand.addEventListener("dblclick", (event) => {
    event.preventDefault();
    window.location.href = "admin.html";
  });
}

const yearEl = document.querySelector("#current-year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
document.documentElement.dataset.uiReady = "true";
