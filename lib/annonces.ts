import "server-only";
import { randomUUID } from "node:crypto";
import { getDb } from "./db";

export type Annonce = {
  id: string;
  user_id: string;
  titre: string;
  description: string;
  prix: number;
  location: string;
  categorie: string | null;
  images: string[];
  is_hidden: boolean;
  created_at: string;
};

type AnnonceRow = Omit<Annonce, "images" | "is_hidden"> & {
  images: string;
  is_hidden: number;
};

function toAnnonce(row: AnnonceRow): Annonce {
  let images: string[] = [];
  try {
    images = JSON.parse(row.images);
  } catch {
    images = [];
  }
  return { ...row, images, is_hidden: row.is_hidden === 1 };
}

export type AnnonceFilters = {
  query?: string; // recherche dans le titre et la description
  location?: string;
  userId?: string;
  includeHidden?: boolean;
};

export function rechercherAnnonces(filters: AnnonceFilters = {}): Annonce[] {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (!filters.includeHidden) where.push("is_hidden = 0");
  if (filters.query) {
    where.push("(titre LIKE ? OR description LIKE ?)");
    params.push(`%${filters.query}%`, `%${filters.query}%`);
  }
  if (filters.location) {
    where.push("location LIKE ?");
    params.push(`%${filters.location}%`);
  }
  if (filters.userId) {
    where.push("user_id = ?");
    params.push(filters.userId);
  }

  const sql = `SELECT * FROM annonces ${
    where.length ? `WHERE ${where.join(" AND ")}` : ""
  } ORDER BY created_at DESC`;
  const rows = getDb().prepare(sql).all(...params) as AnnonceRow[];
  return rows.map(toAnnonce);
}

export function getAnnonceById(id: string): Annonce | null {
  const row = getDb()
    .prepare("SELECT * FROM annonces WHERE id = ?")
    .get(id) as AnnonceRow | undefined;
  return row ? toAnnonce(row) : null;
}

export function creerAnnonce(
  data: Pick<Annonce, "user_id" | "titre" | "description" | "prix" | "location" | "categorie" | "images">,
): Annonce {
  const id = randomUUID();
  getDb()
    .prepare(
      "INSERT INTO annonces (id, user_id, titre, description, prix, location, categorie, images) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      id,
      data.user_id,
      data.titre,
      data.description,
      data.prix,
      data.location,
      data.categorie,
      JSON.stringify(data.images),
    );
  return getAnnonceById(id)!;
}

export function supprimerAnnonce(id: string, userId: string) {
  getDb().prepare("DELETE FROM annonces WHERE id = ? AND user_id = ?").run(id, userId);
}

export function setVisibiliteAnnonce(id: string, userId: string, isHidden: boolean) {
  getDb()
    .prepare("UPDATE annonces SET is_hidden = ? WHERE id = ? AND user_id = ?")
    .run(isHidden ? 1 : 0, id, userId);
}

// ─── Favoris ──────────────────────────────────────────────────────────────────

export function getFavoriIds(userId: string | undefined): Set<string> {
  if (!userId) return new Set();
  const rows = getDb()
    .prepare("SELECT annonce_id FROM favoris WHERE user_id = ?")
    .all(userId) as { annonce_id: string }[];
  return new Set(rows.map((r) => r.annonce_id));
}

export function getAnnoncesFavorites(userId: string): Annonce[] {
  const rows = getDb()
    .prepare(
      `SELECT a.* FROM favoris f JOIN annonces a ON a.id = f.annonce_id
       WHERE f.user_id = ? AND a.is_hidden = 0 ORDER BY f.created_at DESC`,
    )
    .all(userId) as AnnonceRow[];
  return rows.map(toAnnonce);
}

/** Ajoute ou retire l'annonce des favoris. Renvoie le nouvel état. */
export function toggleFavori(userId: string, annonceId: string): boolean {
  const db = getDb();
  const res = db
    .prepare("DELETE FROM favoris WHERE user_id = ? AND annonce_id = ?")
    .run(userId, annonceId);
  if (res.changes > 0) return false;
  db.prepare("INSERT INTO favoris (user_id, annonce_id) VALUES (?, ?)").run(userId, annonceId);
  return true;
}
