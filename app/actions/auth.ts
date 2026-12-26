"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminConfig, createSessionToken, credentialsMatch, SESSION_DAYS } from "@/lib/admin-auth";

// Slows down password guessing. Per server instance, which is enough for one shop.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 8;
const failures = new Map<string, { count: number; since: number }>();

async function clientKey() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
}

export async function signIn(email: string, password: string): Promise<{ error: string }> {
  if (!adminConfig()) {
    return { error: "The admin login isn't set up yet. Add ADMIN_EMAIL, ADMIN_PASSWORD and AUTH_SECRET to the environment, then restart." };
  }

  const key = await clientKey();
  const now = Date.now();
  const record = failures.get(key);
  if (record && now - record.since < WINDOW_MS && record.count >= MAX_FAILURES) {
    return { error: "Too many attempts. Wait 15 minutes and try again." };
  }

  if (!(await credentialsMatch(email, password))) {
    const fresh = !record || now - record.since >= WINDOW_MS;
    failures.set(key, { count: fresh ? 1 : record.count + 1, since: fresh ? now : record.since });
    await new Promise((r) => setTimeout(r, 400));
    return { error: "That email and password don't match." };
  }

  failures.delete(key);
  (await cookies()).set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
  redirect("/dashboard");
}

export async function signOut() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/");
}
