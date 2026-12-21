import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";
import { getUserById, type User } from "./users";

const COOKIE = "bordeal_session";
const DUREE_MS = 30 * 24 * 60 * 60 * 1000; // 30 jours

export async function ouvrirSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + DUREE_MS);
  getDb()
    .prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)")
    .run(token, userId, expires.toISOString());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Mettre COOKIE_SECURE=true quand le site est servi en HTTPS.
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    expires,
  });
}

export async function fermerSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
  store.delete(COOKIE);
}

/** Utilisateur connecté, ou null. */
export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const row = getDb()
    .prepare("SELECT user_id, expires_at FROM sessions WHERE token = ?")
    .get(token) as { user_id: string; expires_at: string } | undefined;
  if (!row || new Date(row.expires_at) < new Date()) return null;
  return getUserById(row.user_id);
}
