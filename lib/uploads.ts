import "server-only";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

// Les photos envoyées sont rangées à côté de la base, dans data/uploads,
// et servies par la route /uploads/[nom].
export const UPLOAD_DIR =
  process.env.UPLOAD_DIR ??
  path.join(path.dirname(process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "x")), "uploads");

export const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const MAX_PHOTOS = 6;
export const MAX_TAILLE = 4 * 1024 * 1024; // 4 Mo par photo

export async function enregistrerPhoto(file: File): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Format d'image non accepté (jpg, png, webp ou gif).");
  if (file.size > MAX_TAILLE) throw new Error("Chaque photo doit faire moins de 4 Mo.");
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const nom = `${randomUUID()}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, nom), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${nom}`;
}
