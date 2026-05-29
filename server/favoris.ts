import { supabase } from "./supabase";
import type { Annonce } from "./annonces";

export type Favori = {
  user_id: string;
  annonce_id: string;
  created_at: string;
};

// ─── Ajouter une annonce en favori ───────────────────────────────────────────

export async function ajouterFavori(
  userId: string,
  annonceId: string
): Promise<Favori> {
  const { data, error } = await supabase
    .from("favoris")
    .insert({ user_id: userId, annonce_id: annonceId })
    .select()
    .single();

  if (error) throw new Error(`Erreur ajout favori : ${error.message}`);
  return data;
}

// ─── Supprimer un favori ──────────────────────────────────────────────────────

export async function supprimerFavori(
  userId: string,
  annonceId: string
): Promise<void> {
  const { error } = await supabase
    .from("favoris")
    .delete()
    .eq("user_id", userId)
    .eq("annonce_id", annonceId);

  if (error) throw new Error(`Erreur suppression favori : ${error.message}`);
}

// ─── Vérifier si une annonce est en favori ───────────────────────────────────

export async function isFavori(
  userId: string,
  annonceId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("favoris")
    .select("annonce_id")
    .eq("user_id", userId)
    .eq("annonce_id", annonceId)
    .maybeSingle();

  if (error) throw new Error(`Erreur vérification favori : ${error.message}`);
  return data !== null;
}

// ─── Lister tous les favoris d'un utilisateur (avec détails de l'annonce) ────

export async function getFavorisUtilisateur(
  userId: string
): Promise<(Favori & { annonces: Annonce })[]> {
  const { data, error } = await supabase
    .from("favoris")
    .select("*, annonces(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Erreur liste favoris : ${error.message}`);
  return data ?? [];
}

// ─── Basculer favori (toggle) ─────────────────────────────────────────────────

export async function toggleFavori(
  userId: string,
  annonceId: string
): Promise<{ isFavori: boolean }> {
  const estFavori = await isFavori(userId, annonceId);

  if (estFavori) {
    await supprimerFavori(userId, annonceId);
    return { isFavori: false };
  } else {
    await ajouterFavori(userId, annonceId);
    return { isFavori: true };
  }
}
