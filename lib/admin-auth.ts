/**
 * Single admin login. The email and password are fixed in the environment
 * (ADMIN_EMAIL, ADMIN_PASSWORD); signing in sets an HMAC-signed cookie keyed
 * with AUTH_SECRET. No user table, no sign-up. Customers never log in: every
 * order and question goes through WhatsApp.
 *
 * Uses Web Crypto only, so the same code runs in the proxy and on the server.
 */

export const ADMIN_COOKIE = "bp_admin";
export const SESSION_DAYS = 30;

const enc = new TextEncoder();

type AdminConfig = { email: string; password: string; secret: string };

/** Null until all three variables are set (and the secret is long enough). */
export function adminConfig(): AdminConfig | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.AUTH_SECRET;
  if (!email || !password || !secret || secret.length < 32) return null;
  return { email, password, secret };
}

function b64url(bytes: Uint8Array) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string) {
  return atob(s.replace(/-/g, "+").replace(/_/g, "/"));
}

async function hmac(data: string, key: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data))));
}

/** Constant-time string comparison (inputs are equal-length digests). */
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Ties sessions to the current credentials: changing ADMIN_EMAIL or
 * ADMIN_PASSWORD signs every device out.
 */
async function credentialStamp(cfg: AdminConfig) {
  return (await hmac(`${cfg.email}\n${cfg.password}`, cfg.secret)).slice(0, 16);
}

/** Compares digests rather than raw strings, so timing reveals nothing about length or content. */
export async function credentialsMatch(email: string, password: string) {
  const cfg = adminConfig();
  if (!cfg) return false;
  const [given, expected] = await Promise.all([
    hmac(`${email.trim().toLowerCase()}\n${password}`, cfg.secret),
    hmac(`${cfg.email}\n${cfg.password}`, cfg.secret),
  ]);
  return same(given, expected);
}

export async function createSessionToken() {
  const cfg = adminConfig();
  if (!cfg) throw new Error("Admin login is not configured");
  const payload = b64url(enc.encode(JSON.stringify({ exp: Date.now() + SESSION_DAYS * 86_400_000, v: await credentialStamp(cfg) })));
  return `${payload}.${await hmac(payload, cfg.secret)}`;
}

export async function verifySessionToken(token: string | undefined) {
  const cfg = adminConfig();
  if (!cfg || !token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !same(sig, await hmac(payload, cfg.secret))) return false;
  try {
    const { exp, v } = JSON.parse(fromB64url(payload)) as { exp: number; v: string };
    return typeof exp === "number" && exp > Date.now() && v === (await credentialStamp(cfg));
  } catch {
    return false;
  }
}
