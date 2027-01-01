import { CONTACT_CONFIG } from "./content.js";
import { STR } from "./i18n.js";

// Espace admin : demandes reçues + modification du contenu du site.
// Toute lecture/écriture sensible passe par la fonction Supabase
// "portfolio-admin" qui vérifie le mot de passe côté serveur.

const FUNCTIONS_URL = `${String(CONTACT_CONFIG.supabaseUrl || "").replace(
  /\/+$/,
  "",
)}/functions/v1/portfolio-admin`;
const ANON_KEY = CONTACT_CONFIG.supabaseAnonKey;
const SESSION_KEY = "portfolio-admin-password";

const SUBJECT_LABELS = {
  "site-vitrine": "Site vitrine",
  boutique: "Boutique en ligne",
  gestion: "Application de gestion",
  automatisation: "Automatisation / IA",
  autre: "Autre demande",
};
const STATUS_LABELS = {
  new: "Nouvelle",
  read: "Lue",
  replied: "Répondu",
  archived: "Archivée",
};
const PROJECT_DEFAULTS = {
  excellence: "https://excellence-services-sarl.com",
  "saint-graal": "https://saintgraalivoirien.com",
  alffa: "https://alffaniger.com",
  global: "https://glsolutions.site",
  stokari: "https://euphonious-platypus-d21181.netlify.app/auth/connexion",
  crm: "https://360crm.excellence-services-sarl.com",
};

const $ = (selector) => document.querySelector(selector);

const loginView = $("#login-view");
const panelView = $("#panel-view");
const loginForm = $("#login-form");
const passwordInput = $("#admin-password");
const loginError = $("#login-error");
const logoutBtn = $("#logout-btn");
const messagesList = $("#messages-list");
const messagesEmpty = $("#messages-empty");
const messagesStatus = $("#messages-status");
const searchMessages = $("#search-messages");
const textsGroups = $("#texts-groups");
const textsStatus = $("#texts-status");
const contentStatus = $("#content-status");

let adminPassword = "";
try {
  adminPassword = sessionStorage.getItem(SESSION_KEY) || "";
} catch {
  adminPassword = "";
}
let messagesCache = [];
let contentCache = { i18n_overrides: {}, contact_config: {}, project_links: {} };
let textsSnapshot = new Map();

function storePassword(value) {
  try {
    if (value) sessionStorage.setItem(SESSION_KEY, value);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // sessionStorage indisponible : le mot de passe restera en mémoire.
  }
}

function setStatus(el, text, kind = "") {
  el.textContent = text;
  el.className = kind ? `status ${kind}` : "status";
}

async function callAdmin(action, payload = {}) {
  const response = await fetch(FUNCTIONS_URL, {
    method: "POST",
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password: adminPassword, action, payload }),
  });
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    const error = new Error(data?.error || `Erreur ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data || {};
}

function showLogin(message) {
  loginView.hidden = false;
  panelView.hidden = true;
  logoutBtn.hidden = true;
  if (message) {
    loginError.textContent = message;
    loginError.hidden = false;
  } else {
    loginError.hidden = true;
  }
}

function showPanel() {
  loginView.hidden = true;
  panelView.hidden = false;
  logoutBtn.hidden = false;
  loginError.hidden = true;
}

function handleAuthError(error) {
  if (error && error.status === 401) {
    adminPassword = "";
    storePassword("");
    showLogin("Session expirée ou mot de passe incorrect. Reconnectez-vous.");
    return true;
  }
  return false;
}

function logout() {
  adminPassword = "";
  storePassword("");
  passwordInput.value = "";
  showLogin();
}

logoutBtn.addEventListener("click", logout);

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  adminPassword = passwordInput.value;
  const submitBtn = loginForm.querySelector("button[type='submit']");
  submitBtn.disabled = true;
  try {
    await callAdmin("verify");
    storePassword(adminPassword);
    passwordInput.value = "";
    showPanel();
    await loadAll();
  } catch (error) {
    adminPassword = "";
    loginError.textContent =
      error.status === 401
        ? "Mot de passe incorrect."
        : `Connexion impossible : ${error.message}`;
    loginError.hidden = false;
  } finally {
    submitBtn.disabled = false;
  }
});

// --- Onglets ---------------------------------------------------------------
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
    document.querySelectorAll(".pane").forEach((pane) => {
      pane.hidden = pane.id !== `pane-${tab.dataset.tab}`;
    });
  });
});

// --- Demandes reçues ---------------------------------------------------------
function updateStats() {
  $("#stat-total").textContent = String(messagesCache.length);
  $("#stat-new").textContent = String(
    messagesCache.filter((m) => m.status === "new").length,
  );
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value || "");
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildSelect(options, value) {
  const select = document.createElement("select");
  for (const [optionValue, label] of Object.entries(options)) {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = label;
    select.appendChild(option);
  }
  select.value = value;
  return select;
}

async function reloadMessages(okMessage) {
  try {
    const data = await callAdmin("listMessages");
    messagesCache = Array.isArray(data.rows) ? data.rows : [];
    renderMessages();
    updateStats();
    if (okMessage) setStatus(messagesStatus, okMessage, "ok");
  } catch (error) {
    if (!handleAuthError(error)) {
      setStatus(messagesStatus, `Erreur : ${error.message}`, "err");
    }
  }
}

function messageCard(message) {
  const card = document.createElement("article");
  card.className = "msg-card";

  const head = document.createElement("div");
  head.className = "msg-head";
  const nameEl = document.createElement("span");
  nameEl.className = "msg-name";
  nameEl.textContent = message.name || "Sans nom";
  const badge = document.createElement("span");
  badge.className = `badge ${message.status || "new"}`;
  badge.textContent = STATUS_LABELS[message.status] || message.status || "Nouvelle";
  const dateEl = document.createElement("span");
  dateEl.className = "msg-date";
  dateEl.textContent = formatDate(message.created_at);
  head.append(nameEl, badge, dateEl);

  const meta = document.createElement("div");
  const subjectEl = document.createElement("span");
  subjectEl.className = "msg-subject";
  subjectEl.textContent = SUBJECT_LABELS[message.subject] || message.subject || "";
  const replyLink = document.createElement("a");
  replyLink.className = "reply-link";
  replyLink.href = `mailto:${message.email}?subject=${encodeURIComponent(
    `[Portfolio] ${subjectEl.textContent}`,
  )}`;
  replyLink.textContent = `✉ ${message.email || ""}`;
  const localeEl = document.createElement("span");
  localeEl.className = "msg-date";
  localeEl.textContent = ` · ${(message.locale || "fr").toUpperCase()}`;
  meta.append(subjectEl, document.createTextNode(" — "), replyLink, localeEl);

  const text = document.createElement("p");
  text.className = "msg-text clamped";
  text.textContent = message.message || "";

  const actions = document.createElement("div");
  actions.className = "msg-actions";

  const expandBtn = document.createElement("button");
  expandBtn.type = "button";
  expandBtn.className = "btn-small";
  expandBtn.textContent = "Déplier";
  expandBtn.addEventListener("click", () => {
    const clamped = text.classList.toggle("clamped");
    expandBtn.textContent = clamped ? "Déplier" : "Replier";
  });

  const statusSelect = buildSelect(STATUS_LABELS, message.status || "new");
  statusSelect.setAttribute("aria-label", "Statut de la demande");
  statusSelect.addEventListener("change", async () => {
    statusSelect.disabled = true;
    try {
      await callAdmin("updateMessage", { id: message.id, status: statusSelect.value });
      await reloadMessages("Statut enregistré.");
    } catch (error) {
      if (!handleAuthError(error)) {
        setStatus(messagesStatus, `Erreur : ${error.message}`, "err");
        statusSelect.disabled = false;
      }
    }
  });

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "btn-small";
  editBtn.textContent = "Modifier";
  editBtn.addEventListener("click", () => {
    editBox.hidden = !editBox.hidden;
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn-small btn-danger";
  deleteBtn.textContent = "Supprimer";
  deleteBtn.addEventListener("click", async () => {
    const label = message.name ? `la demande de ${message.name}` : "cette demande";
    if (!window.confirm(`Supprimer définitivement ${label} ?`)) return;
    try {
      await callAdmin("deleteMessage", { id: message.id });
      await reloadMessages("Demande supprimée.");
    } catch (error) {
      if (!handleAuthError(error)) {
        setStatus(messagesStatus, `Erreur : ${error.message}`, "err");
      }
    }
  });

  actions.append(expandBtn, statusSelect, editBtn, deleteBtn);

  // Formulaire de modification de la demande
  const editBox = document.createElement("div");
  editBox.className = "msg-edit";
  editBox.hidden = true;

  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.value = message.name || "";
  nameInput.setAttribute("aria-label", "Nom");
  const emailInput = document.createElement("input");
  emailInput.type = "email";
  emailInput.value = message.email || "";
  emailInput.setAttribute("aria-label", "E-mail");
  const subjectSelect = buildSelect(SUBJECT_LABELS, message.subject || "autre");
  const localeSelect = buildSelect({ fr: "Français", en: "English" }, message.locale || "fr");
  const messageArea = document.createElement("textarea");
  messageArea.rows = 4;
  messageArea.value = message.message || "";

  const editActions = document.createElement("div");
  editActions.className = "msg-actions";
  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "btn-small";
  saveBtn.textContent = "Enregistrer";
  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn-small";
  cancelBtn.textContent = "Annuler";
  cancelBtn.addEventListener("click", () => {
    editBox.hidden = true;
  });
  saveBtn.addEventListener("click", async () => {
    saveBtn.disabled = true;
    try {
      await callAdmin("updateMessage", {
        id: message.id,
        name: nameInput.value,
        email: emailInput.value,
        subject: subjectSelect.value,
        message: messageArea.value,
        locale: localeSelect.value,
      });
      await reloadMessages("Demande mise à jour.");
    } catch (error) {
      if (!handleAuthError(error)) {
        setStatus(messagesStatus, `Erreur : ${error.message}`, "err");
        saveBtn.disabled = false;
      }
    }
  });
  editActions.append(saveBtn, cancelBtn);
  editBox.append(
    nameInput,
    emailInput,
    subjectSelect,
    localeSelect,
    messageArea,
    editActions,
  );

  card.append(head, meta, text, actions, editBox);
  return card;
}

function renderMessages() {
  const query = searchMessages.value.trim().toLowerCase();
  const rows = query
    ? messagesCache.filter((m) =>
        `${m.name || ""} ${m.email || ""} ${m.message || ""} ${m.subject || ""}`
          .toLowerCase()
          .includes(query),
      )
    : messagesCache;

  messagesList.replaceChildren(...rows.map(messageCard));
  messagesEmpty.hidden = messagesCache.length !== 0;
}

searchMessages.addEventListener("input", renderMessages);
$("#reload-messages").addEventListener("click", () => reloadMessages());

// --- Textes du site ----------------------------------------------------------
function buildTextsForm() {
  textsGroups.replaceChildren();
  textsSnapshot = new Map();

  const overrides = contentCache.i18n_overrides || {};
  const keys = [
    ...new Set([...Object.keys(STR.en || {}), ...Object.keys(STR.fr || {})]),
  ].sort();

  const groups = new Map();
  for (const key of keys) {
    const group = key.split(".")[0];
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(key);
  }

  let firstGroup = true;
  for (const [groupName, groupKeys] of groups) {
    const details = document.createElement("details");
    details.className = "text-group";
    details.open = firstGroup;
    details.dataset.group = groupName;
    firstGroup = false;

    const summary = document.createElement("summary");
    summary.textContent = `${groupName} (${groupKeys.length})`;
    const body = document.createElement("div");
    body.className = "text-group-body";

    for (const key of groupKeys) {
      const block = document.createElement("div");
      block.dataset.keyBlock = key;

      const keyEl = document.createElement("div");
      keyEl.className = "text-key";
      keyEl.textContent = key;
      block.appendChild(keyEl);

      for (const lang of ["fr", "en"]) {
        const label = document.createElement("label");
        label.className = "text-lang-label";
        label.textContent = lang === "fr" ? "Français" : "English";
        const area = document.createElement("textarea");
        area.className = "text-field";
        area.dataset.key = key;
        area.dataset.lang = lang;
        const saved = overrides[lang]?.[key];
        const builtin = STR[lang]?.[key] ?? "";
        area.value = typeof saved === "string" ? saved : builtin;
        area.rows = area.value.length > 140 ? 4 : 2;
        area.setAttribute("aria-label", `${key} (${lang})`);
        textsSnapshot.set(`${lang}:${key}`, area.value);
        area.addEventListener("input", () => {
          area.classList.toggle(
            "modified",
            area.value !== textsSnapshot.get(`${lang}:${key}`),
          );
        });
        block.append(label, area);
      }
      body.appendChild(block);
    }

    details.append(summary, body);
    textsGroups.appendChild(details);
  }
}

$("#search-texts").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".text-group").forEach((group) => {
    let anyVisible = false;
    group.querySelectorAll("[data-key-block]").forEach((block) => {
      const key = block.dataset.keyBlock.toLowerCase();
      const values = [...block.querySelectorAll("textarea")]
        .map((area) => area.value.toLowerCase())
        .join(" ");
      const visible = !query || key.includes(query) || values.includes(query);
      block.style.display = visible ? "" : "none";
      if (visible) anyVisible = true;
    });
    group.style.display = anyVisible ? "" : "none";
    if (query) group.open = anyVisible;
  });
});

$("#save-texts").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const diffs = { fr: {}, en: {} };
  document.querySelectorAll("textarea.text-field").forEach((area) => {
    const builtin = STR[area.dataset.lang]?.[area.dataset.key] ?? "";
    if (area.value !== builtin) {
      diffs[area.dataset.lang][area.dataset.key] = area.value;
    }
  });

  if (!Object.keys(diffs.fr).length && !Object.keys(diffs.en).length) {
    setStatus(textsStatus, "Aucun changement par rapport aux textes d’origine.");
    return;
  }

  button.disabled = true;
  try {
    await callAdmin("saveContent", { key: "i18n_overrides", value: diffs });
    contentCache.i18n_overrides = diffs;
    document.querySelectorAll("textarea.text-field").forEach((area) => {
      textsSnapshot.set(`${area.dataset.lang}:${area.dataset.key}`, area.value);
      area.classList.remove("modified");
    });
    setStatus(
      textsStatus,
      "Textes enregistrés. Le site public les appliquera au prochain chargement.",
      "ok",
    );
  } catch (error) {
    if (!handleAuthError(error)) {
      setStatus(textsStatus, `Erreur : ${error.message}`, "err");
    }
  } finally {
    button.disabled = false;
  }
});

// --- Coordonnées & liens projets ---------------------------------------------
function fillContentForms() {
  const contact = contentCache.contact_config || {};
  $("#coord-email").value = contact.email || CONTACT_CONFIG.email || "";
  $("#coord-whatsapp").value = contact.whatsapp || CONTACT_CONFIG.whatsapp || "";
  $("#coord-github").value = contact.github || CONTACT_CONFIG.github || "";
  $("#coord-linkedin").value = contact.linkedin || CONTACT_CONFIG.linkedin || "";

  const links = contentCache.project_links || {};
  for (const [key, fallback] of Object.entries(PROJECT_DEFAULTS)) {
    const input = document.getElementById(`proj-${key}`);
    if (input) input.value = links[key] || fallback;
  }
}

async function saveContent(key, value, button) {
  button.disabled = true;
  try {
    await callAdmin("saveContent", { key, value });
    contentCache[key] = value;
    setStatus(contentStatus, "Enregistré. Le site public utilisera ces valeurs.", "ok");
  } catch (error) {
    if (!handleAuthError(error)) {
      setStatus(contentStatus, `Erreur : ${error.message}`, "err");
    }
  } finally {
    button.disabled = false;
  }
}

$("#save-coords").addEventListener("click", (event) => {
  const value = {
    email: $("#coord-email").value.trim(),
    whatsapp: $("#coord-whatsapp").value.trim(),
    github: $("#coord-github").value.trim(),
    linkedin: $("#coord-linkedin").value.trim(),
  };
  if (value.email && !value.email.includes("@")) {
    setStatus(contentStatus, "L’e-mail semble invalide.", "err");
    return;
  }
  saveContent("contact_config", value, event.currentTarget);
});

$("#save-projects").addEventListener("click", (event) => {
  const value = {};
  for (const key of Object.keys(PROJECT_DEFAULTS)) {
    const input = document.getElementById(`proj-${key}`);
    const url = input ? input.value.trim() : "";
    if (url && !/^https?:\/\//i.test(url)) {
      setStatus(contentStatus, `Lien invalide pour ${key} (doit commencer par https://).`, "err");
      return;
    }
    if (url) value[key] = url;
  }
  saveContent("project_links", value, event.currentTarget);
});

// --- Chargement initial --------------------------------------------------------
async function loadContent() {
  try {
    const data = await callAdmin("getContent");
    const rows = Array.isArray(data.rows) ? data.rows : [];
    for (const row of rows) {
      if (row && typeof row.key === "string") {
        contentCache[row.key] = row.value || {};
      }
    }
    buildTextsForm();
    fillContentForms();
  } catch (error) {
    if (!handleAuthError(error)) {
      setStatus(contentStatus, `Erreur de chargement du contenu : ${error.message}`, "err");
    }
  }
}

async function loadAll() {
  await reloadMessages();
  await loadContent();
}

if (adminPassword) {
  callAdmin("verify")
    .then(() => {
      showPanel();
      return loadAll();
    })
    .catch(() => {
      adminPassword = "";
      storePassword("");
      showLogin();
    });
} else {
  showLogin();
}
