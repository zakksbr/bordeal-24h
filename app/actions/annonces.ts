"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { supprimerAnnonce, toggleFavori } from "@/lib/annonces";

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
