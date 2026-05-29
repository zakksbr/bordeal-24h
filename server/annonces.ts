import { supabase, supabaseAdmin } from "./supabase";

export type Annonce = {
  id: string;
  user_id: string;
  titre: string;
  description: string;
  prix: number;
  location: string;
  images: string[];
  is_hidden: boolean;
  created_at: string;
  categories?: string[];
};

export type AnnonceFilters = {
  query?: string;         // recherche texte (titre + description)
  location?: string;      // ville ou région
  categories?: string[];  // une ou plusieurs catégories
  prixMin?: number;
  prixMax?: number;
  userId?: string;        // pour filtrer les annonces d'un utilisateur
  includeHidden?: boolean; // uniquement pour le propriétaire ou un modérateur
};

// ─── Créer une annonce ────────────────────────────────────────────────────────

export async function creerAnnonce(
  data: Omit<Annonce, "id" | "created_at" | "is_hidden">
): Promise<Annonce> {
  const { data: annonce, error } = await supabase
    .from("annonces")
    .insert({ ...data, is_hidden: false })
    .select()
    .single();

  if (error) throw new Error(`Erreur création annonce : ${error.message}`);
  return annonce;
}

// ─── Récupérer une annonce par ID ─────────────────────────────────────────────

export async function getAnnonceById(id: string): Promise<Annonce | null> {
  const { data, error } = await supabase
    .from("annonces")
    .select("*")
    .eq("id", id)
    .eq("is_hidden", false)
    .single();

  if (error) return null;
  return data;
}

// ─── Récupérer une annonce même masquée (pour le propriétaire) ───────────────

export async function getAnnonceByIdForOwner(
  id: string,
  userId: string
): Promise<Annonce | null> {
  const { data, error } = await supabase
    .from("annonces")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error) return null;
  return data;
}

// ─── Rechercher et filtrer les annonces ──────────────────────────────────────

export async function rechercherAnnonces(
  filters: AnnonceFilters = {},
  page = 1,
  pageSize = 20
): Promise<{ annonces: Annonce[]; total: number }> {
  let queryBuilder = supabase
    .from("annonces")
    .select("*", { count: "exact" });

  // Par défaut on n'affiche pas les annonces masquées
  if (!filters.includeHidden) {
    queryBuilder = queryBuilder.eq("is_hidden", false);
  }

  // Recherche plein texte sur titre + description
  if (filters.query) {
    queryBuilder = queryBuilder.or(
      `titre.ilike.%${filters.query}%,description.ilike.%${filters.query}%`
    );
  }

  // Filtre par localisation
  if (filters.location) {
    queryBuilder = queryBuilder.ilike("location", `%${filters.location}%`);
  }

  // Filtre par fourchette de prix
  if (filters.prixMin !== undefined) {
    queryBuilder = queryBuilder.gte("prix", filters.prixMin);
  }
  if (filters.prixMax !== undefined) {
    queryBuilder = queryBuilder.lte("prix", filters.prixMax);
  }

  // Filtre par utilisateur
  if (filters.userId) {
    queryBuilder = queryBuilder.eq("user_id", filters.userId);
  }

  // Pagination
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  queryBuilder = queryBuilder
    .order("created_at", { ascending: false })
    .range(from, to);

  const { data, error, count } = await queryBuilder;

  if (error) throw new Error(`Erreur recherche annonces : ${error.message}`);
  return { annonces: data ?? [], total: count ?? 0 };
}

// ─── Lister les annonces d'un utilisateur ────────────────────────────────────

export async function getAnnoncesParUtilisateur(
  userId: string,
  includeHidden = true
): Promise<Annonce[]> {
  let queryBuilder = supabase
    .from("annonces")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (!includeHidden) {
    queryBuilder = queryBuilder.eq("is_hidden", false);
  }

  const { data, error } = await queryBuilder;
  if (error) throw new Error(`Erreur liste annonces utilisateur : ${error.message}`);
  return data ?? [];
}

// ─── Modifier une annonce ─────────────────────────────────────────────────────

export async function modifierAnnonce(
  id: string,
  userId: string,
  updates: Partial<Omit<Annonce, "id" | "user_id" | "created_at">>
): Promise<Annonce> {
  const { data, error } = await supabase
    .from("annonces")
    .update(updates)
    .eq("id", id)
    .eq("user_id", userId) // sécurité : seul le propriétaire peut modifier
    .select()
    .single();

  if (error) throw new Error(`Erreur modification annonce : ${error.message}`);
  return data;
}

// ─── Masquer / afficher une annonce ──────────────────────────────────────────

export async function toggleVisibiliteAnnonce(
  id: string,
  userId: string,
  isHidden: boolean
): Promise<Annonce> {
  const { data, error } = await supabase
    .from("annonces")
    .update({ is_hidden: isHidden })
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) throw new Error(`Erreur visibilité annonce : ${error.message}`);
  return data;
}

// ─── Supprimer une annonce ────────────────────────────────────────────────────

export async function supprimerAnnonce(
  id: string,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from("annonces")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw new Error(`Erreur suppression annonce : ${error.message}`);
}

// ─── Supprimer une annonce (admin / modérateur) ───────────────────────────────

export async function supprimerAnnonceAdmin(id: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("annonces")
    .delete()
    .eq("id", id);

  if (error) throw new Error(`Erreur suppression admin : ${error.message}`);
}

// ─── Masquer une annonce (modérateur) ────────────────────────────────────────

export async function masquerAnnonceAdmin(
  id: string,
  isHidden: boolean
): Promise<void> {
  const { error } = await supabaseAdmin
    .from("annonces")
    .update({ is_hidden: isHidden })
    .eq("id", id);

  if (error) throw new Error(`Erreur masquage admin : ${error.message}`);
}
