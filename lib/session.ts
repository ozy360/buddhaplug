import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifySessionToken } from "./admin-auth";
import { hasDb } from "./db";

/** Full session check. Call at the top of every dashboard page and every admin Server Action. */
export async function requireStaff() {
  if (!hasDb) redirect("/login?setup=db");
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  // Next can load a page ahead of time with the cookie already in hand. The check below reads the
  // clock (has the session run out?), so tell Next to leave it, and all after it, for the real request.
  await io();
  if (!(await verifySessionToken(token))) redirect("/login");
  return { email: process.env.ADMIN_EMAIL?.trim() ?? "" };
}
