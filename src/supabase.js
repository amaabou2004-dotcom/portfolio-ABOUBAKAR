import { CONTACT_CONFIG } from "./content.js";

const TABLE_NAME_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

function supabaseConfig() {
  const url = String(CONTACT_CONFIG.supabaseUrl || "")
    .trim()
    .replace(/\/+$/, "");
  const key = String(CONTACT_CONFIG.supabaseAnonKey || "").trim();
  const rawTable = String(CONTACT_CONFIG.supabaseTable || "contact_messages").trim();
  const table = TABLE_NAME_RE.test(rawTable) ? rawTable : "contact_messages";
  let isHttps = false;
  try {
    isHttps = new URL(url).protocol === "https:";
  } catch {
    isHttps = false;
  }
  return { url, key, table, configured: isHttps && Boolean(key) };
}

export function isSupabaseConfigured() {
  return supabaseConfig().configured;
}

/**
 * Insert one contact message into Supabase via the REST (PostgREST) API.
 * Uses the public publishable key — safe in the browser because Row Level
 * Security only allows anonymous INSERT on this table (no SELECT policy).
 */
export async function submitContactMessage(payload, { signal } = {}) {
  const { url, key, table, configured } = supabaseConfig();
  if (!configured) {
    throw new Error("Supabase is not configured");
  }
  const response = await fetch(`${url}/rest/v1/${encodeURIComponent(table)}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) {
    throw new Error(`Supabase insert failed (HTTP ${response.status})`);
  }
  return true;
}
