import fs from "node:fs/promises";
import path from "node:path";
import { TYPES, UPLOAD_DIR } from "@/lib/uploads";

const MIME = Object.fromEntries(Object.entries(TYPES).map(([mime, ext]) => [ext, mime]));

export async function GET(_req: Request, { params }: { params: Promise<{ nom: string }> }) {
  const { nom } = await params;
  // Nom généré par le serveur : uuid + extension, rien d'autre.
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp|gif)$/.test(nom)) {
    return new Response("Introuvable", { status: 404 });
  }
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, nom));
    return new Response(data, {
      headers: {
        "Content-Type": MIME[nom.split(".").pop()!],
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Introuvable", { status: 404 });
  }
}
