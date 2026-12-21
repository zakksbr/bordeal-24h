"use server";

import { redirect } from "next/navigation";
import { creerUtilisateur, verifierIdentifiants } from "@/lib/users";
import { fermerSession, ouvrirSession } from "@/lib/session";

export type AuthState = { error?: string } | undefined;

function cheminRetour(formData: FormData) {
  const next = String(formData.get("next") ?? "");
  // On n'accepte que les chemins internes pour éviter les redirections externes.
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function seConnecter(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const user = verifierIdentifiants(email, password);
  if (!user) return { error: "Email ou mot de passe incorrect." };
  await ouvrirSession(user.id);
  redirect(cheminRetour(formData));
}

export async function sInscrire(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const prenom = String(formData.get("prenom") ?? "").trim();
  const nom = String(formData.get("nom") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!prenom || !nom) return { error: "Indiquez votre prénom et votre nom." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Adresse email invalide." };
  if (password.length < 8) return { error: "Le mot de passe doit faire au moins 8 caractères." };

  const user = creerUtilisateur({ email, password, prenom, nom });
  if (!user) return { error: "Un compte existe déjà avec cet email." };
  await ouvrirSession(user.id);
  redirect(cheminRetour(formData));
}

export async function seDeconnecter() {
  await fermerSession();
  redirect("/");
}
