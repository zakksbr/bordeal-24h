import { supabase, supabaseAdmin } from "./supabase";

export type Profile = {
  id: string;
  email: string;
  username: string;
  phone: string;
  avatar_url: string;
  created_at: string;
};

// ─── Récupérer un profil par ID ───────────────────────────────────────────────

export async function getProfileById(id: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

// ─── Récupérer un profil par username ────────────────────────────────────────

export async function getProfileByUsername(
  username: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (error) return null;
  return data;
}

// ─── Créer un profil (appelé après l'inscription via Supabase Auth) ───────────

export async function creerProfile(
  id: string,
  email: string,
  username: string
): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .insert({ id, email, username })
    .select()
    .single();

  if (error) throw new Error(`Erreur création profil : ${error.message}`);
  return data;
}

// ─── Modifier son profil ──────────────────────────────────────────────────────

export async function modifierProfile(
  id: string,
  updates: Partial<Pick<Profile, "username" | "phone" | "avatar_url" | "email">>
): Promise<Profile> {
  
  if (updates.username) {
    const existant = await getProfileByUsername(updates.username);
    if (existant && existant.id !== id) {
      throw new Error("Ce nom d'utilisateur est déjà pris.");
    }
  }
  if (updates.email) {
    const { error: authError } = await supabase.auth.updateUser({
      email: updates.email,
    });
    
    if (authError) {
      throw new Error(`Erreur lors du changement d'e-mail : ${authError.message}`);
    }
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(`Erreur modification profil : ${error.message}`);
  return data;
}

// ─── Uploader un avatar ───────────────────────────────────────────────────────

export async function uploadAvatar(
  userId: string,
  file: File
): Promise<string> {
  const extension = file.name.split(".").pop();
  const filePath = `avatars/${userId}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, { upsert: true });

  if (uploadError) throw new Error(`Erreur upload avatar : ${uploadError.message}`);

  const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
  return data.publicUrl;
}

// ─── Supprimer son compte ─────────────────────────────────────────────────────

export async function supprimerCompte(userId: string): Promise<void> {
  // 1. Supprimer le profil (les annonces et favoris seront supprimés en cascade si configuré dans Supabase)
  const { error: profileError } = await supabase
    .from("profiles")
    .delete()
    .eq("id", userId);

  if (profileError) throw new Error(`Erreur suppression profil : ${profileError.message}`);

  // 2. Supprimer le compte Auth via le client admin
  const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);

  if (authError) throw new Error(`Erreur suppression compte : ${authError.message}`);
}

// ─── Inscription ──────────────────────────────────────────────────────────────

export async function inscrire(
  email: string,
  password: string,
  username: string
): Promise<{ userId: string }> {
  // 1. Créer le compte Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authError || !authData.user) {
    throw new Error(authError?.message ?? "Erreur lors de l'inscription.");
  }

  // 2. Créer le profil associé
  await creerProfile(authData.user.id, email, username);

  return { userId: authData.user.id };
}

// ─── Connexion ────────────────────────────────────────────────────────────────

export async function connecter(
  email: string,
  password: string
): Promise<{ userId: string; accessToken: string }> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user || !data.session) {
    throw new Error(error?.message ?? "Email ou mot de passe incorrect.");
  }

  return {
    userId: data.user.id,
    accessToken: data.session.access_token,
  };
}

// ─── Déconnexion ──────────────────────────────────────────────────────────────

export async function deconnecter(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Erreur déconnexion : ${error.message}`);
}