// Portfolio Aboubakar Labs — fonction admin (Edge Function Supabase).
// Pont sécurisé entre la page d'administration (admin.html) et la base :
// le mot de passe admin est vérifié ICI, côté serveur, depuis le secret
// ADMIN_PASSWORD. Il n'existe ni dans le code du site, ni dans le dépôt.
// Les lectures/écritures utilisent la clé service_role (jamais côté client).
//
// Actions (POST JSON { password, action, payload }) :
//   verify          -> { ok: true }
//   listMessages    -> { rows: [...] }        (demandes du formulaire)
//   updateMessage   -> { row }                (payload: { id, ...champs })
//   deleteMessage   -> { ok: true }           (payload: { id })
//   getContent      -> { rows: [...] }        (contenu éditable du site)
//   saveContent     -> { row }                (payload: { key, value })

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const CONTENT_KEYS = ["i18n_overrides", "contact_config", "project_links"];
const MESSAGE_FIELDS = ["name", "email", "subject", "message", "status", "locale"];
const SUBJECTS = ["site-vitrine", "boutique", "gestion", "automatisation", "autre"];
const STATUSES = ["new", "read", "replied", "archived"];

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function passwordOk(candidate: unknown): boolean {
  const expected = Deno.env.get("ADMIN_PASSWORD") || "";
  if (!expected || typeof candidate !== "string") return false;
  if (candidate.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) {
    diff |= candidate.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

async function sb(path: string, opts: RequestInit = {}): Promise<unknown> {
  const url = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...opts,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(opts.headers || {}),
    },
  });
  const text = await response.text();
  let data: unknown = text;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  if (!response.ok) {
    throw new Error(`Supabase ${response.status}: ${text.slice(0, 400)}`);
  }
  return data;
}

function cleanMessagePatch(payload: Record<string, unknown>): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  for (const field of MESSAGE_FIELDS) {
    if (!(field in payload)) continue;
    const raw = payload[field];
    if (typeof raw !== "string") throw new Error(`Champ ${field} invalide`);
    const value = raw.trim();
    if (field === "status" && !STATUSES.includes(value)) throw new Error("Statut invalide");
    if (field === "subject" && !SUBJECTS.includes(value)) throw new Error("Sujet invalide");
    if (field === "name" && (value.length < 2 || value.length > 100)) throw new Error("Nom invalide");
    if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) throw new Error("E-mail invalide");
    if (field === "message" && (value.length < 20 || value.length > 2000)) throw new Error("Message invalide (20 à 2000 caractères)");
    if (field === "locale" && value !== "fr" && value !== "en") throw new Error("Langue invalide");
    patch[field] = value;
  }
  if (Object.keys(patch).length === 0) throw new Error("Aucun champ à modifier");
  return patch;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Méthode non autorisée (POST requis)" }, 405);
  }

  let body: { password?: unknown; action?: unknown; payload?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Requête JSON invalide" }, 400);
  }

  if (!passwordOk(body.password)) {
    return json({ error: "Mot de passe incorrect" }, 401);
  }

  const action = String(body.action || "");
  const payload = (body.payload || {}) as Record<string, unknown>;

  try {
    switch (action) {
      case "verify":
        return json({ ok: true });

      case "listMessages": {
        const rows = await sb("contact_messages?select=*&order=created_at.desc&limit=200");
        return json({ rows });
      }

      case "updateMessage": {
        const id = String(payload.id || "");
        if (!id) return json({ error: "id manquant" }, 400);
        const patch = cleanMessagePatch(payload);
        const rows = (await sb(
          `contact_messages?id=eq.${encodeURIComponent(id)}`,
          { method: "PATCH", body: JSON.stringify(patch) },
        )) as Array<Record<string, unknown>>;
        return json({ row: Array.isArray(rows) ? rows[0] || null : null });
      }

      case "deleteMessage": {
        const id = String(payload.id || "");
        if (!id) return json({ error: "id manquant" }, 400);
        await sb(`contact_messages?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
        return json({ ok: true });
      }

      case "getContent": {
        const rows = await sb("site_content?select=*");
        return json({ rows });
      }

      case "saveContent": {
        const key = String(payload.key || "");
        if (!CONTENT_KEYS.includes(key)) return json({ error: "Clé de contenu inconnue" }, 400);
        const value = payload.value;
        if (value === null || typeof value !== "object") return json({ error: "Valeur invalide" }, 400);
        if (JSON.stringify(value).length > 300000) return json({ error: "Contenu trop volumineux" }, 400);
        const rows = (await sb("site_content?on_conflict=key", {
          method: "POST",
          headers: { Prefer: "return=representation,resolution=merge-duplicates" },
          body: JSON.stringify({ key, value, updated_at: new Date().toISOString() }),
        })) as Array<Record<string, unknown>>;
        return json({ row: Array.isArray(rows) ? rows[0] || null : null });
      }

      default:
        return json({ error: `Action inconnue : ${action}` }, 400);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return json({ error: message }, 500);
  }
});
