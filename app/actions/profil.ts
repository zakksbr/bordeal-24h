"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser, fermerSession } from "@/lib/session";
import { modifierProfil, supprimerUtilisateur } from "@/lib/users";

export type ProfilState = { error?: string; ok?: boolean } | undefined;

export async function enregistrerProfil(_prev: ProfilState, formData: FormData): Promise<ProfilState> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/profile");

  const data = {
    nom: String(formData.get("nom") ?? "").trim(),
    prenom: String(formData.get("prenom") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    telephone: String(formData.get("telephone") ?? "").trim(),
  };
  if (!data.nom || !data.prenom) return { error: "Le nom et le prénom sont obligatoires." };
  if (!/^\S+@\S+\.\S+$/.test(data.email)) return { error: "Adresse email invalide." };
  if (!modifierProfil(user.id, data)) return { error: "Cet email est déjà utilisé." };

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function supprimerMonCompte() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  await fermerSession();
  supprimerUtilisateur(user.id);
  redirect("/");
}
