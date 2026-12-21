"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { creerAnnonce, supprimerAnnonce, toggleFavori } from "@/lib/annonces";
import { enregistrerPhoto, MAX_PHOTOS } from "@/lib/uploads";

/** Ajoute/retire un favori. Renvoie null si l'utilisateur n'est pas connecté. */
export async function basculerFavori(annonceId: string): Promise<boolean | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const etat = toggleFavori(user.id, annonceId);
  revalidatePath("/favoris");
  return etat;
}

export async function supprimerMonAnnonce(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  supprimerAnnonce(String(formData.get("id")), user.id);
  revalidatePath("/");
  revalidatePath("/mes-annonces");
}

export type PublierState = { error?: string } | undefined;

export async function publierAnnonce(formData: FormData): Promise<PublierState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Vous devez être connecté pour publier une annonce." };

  const titre = String(formData.get("titre") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categorie = String(formData.get("categorie") ?? "").trim() || null;
  const location = String(formData.get("location") ?? "").trim();
  const prix = Number(formData.get("prix"));
  const photos = formData.getAll("photos").filter((p): p is File => p instanceof File && p.size > 0);

  if (!titre) return { error: "Le titre est obligatoire." };
  if (!Number.isFinite(prix) || prix < 0) return { error: "Le prix n'est pas valide." };
  if (photos.length > MAX_PHOTOS) return { error: `${MAX_PHOTOS} photos maximum.` };

  let images: string[];
  try {
    images = await Promise.all(photos.map(enregistrerPhoto));
  } catch (e) {
    return { error: (e as Error).message };
  }

  const annonce = creerAnnonce({
    user_id: user.id,
    titre,
    description,
    prix,
    location,
    categorie,
    images,
  });
  revalidatePath("/");
  revalidatePath("/mes-annonces");
  redirect(`/annonces/${annonce.id}`);
}
