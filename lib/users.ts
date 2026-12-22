import "server-only";
import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import { hashPassword, verifyPassword } from "./password";

export type User = {
  id: string;
  email: string;
  prenom: string;
  nom: string;
  telephone: string;
  created_at: string;
};

const COLUMNS = "id, email, prenom, nom, telephone, created_at";

export function getUserById(id: string): User | null {
  const row = getDb().prepare(`SELECT ${COLUMNS} FROM users WHERE id = ?`).get(id);
  return row ? ({ ...row } as User) : null;
}

export function getUsersByIds(ids: string[]): Map<string, User> {
  if (ids.length === 0) return new Map();
  const rows = getDb()
    .prepare(`SELECT ${COLUMNS} FROM users WHERE id IN (${ids.map(() => "?").join(",")})`)
    .all(...ids) as User[];
  return new Map(rows.map((u) => [u.id, u]));
}

export function creerUtilisateur(data: {
  email: string;
  password: string;
  prenom: string;
  nom: string;
}): User | null {
  const db = getDb();
  const email = data.email.trim().toLowerCase();
  const existe = db.prepare("SELECT 1 FROM users WHERE email = ?").get(email);
  if (existe) return null;
  const id = randomUUID();
  db.prepare(
    "INSERT INTO users (id, email, password_hash, prenom, nom) VALUES (?, ?, ?, ?, ?)",
  ).run(id, email, hashPassword(data.password), data.prenom.trim(), data.nom.trim());
  return getUserById(id);
}

export function verifierIdentifiants(email: string, password: string): User | null {
  const row = getDb()
    .prepare("SELECT id, password_hash FROM users WHERE email = ?")
    .get(email.trim().toLowerCase()) as { id: string; password_hash: string } | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) return null;
  return getUserById(row.id);
}

/** Met à jour le profil. Renvoie false si l'email est déjà pris. */
export function modifierProfil(
  id: string,
  data: Pick<User, "email" | "prenom" | "nom" | "telephone">,
): boolean {
  const db = getDb();
  const email = data.email.trim().toLowerCase();
  const pris = db.prepare("SELECT 1 FROM users WHERE email = ? AND id <> ?").get(email, id);
  if (pris) return false;
  db.prepare("UPDATE users SET email = ?, prenom = ?, nom = ?, telephone = ? WHERE id = ?").run(
    email,
    data.prenom.trim(),
    data.nom.trim(),
    data.telephone.trim(),
    id,
  );
  return true;
}

export function supprimerUtilisateur(id: string) {
  getDb().prepare("DELETE FROM users WHERE id = ?").run(id);
}
