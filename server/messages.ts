import { supabase } from "./supabase";

export type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
};

export type Conversation = {
  interlocuteurId: string;
  dernierMessage: Message;
  nonLus: number;
};

// ─── Envoyer un message ───────────────────────────────────────────────────────

export async function envoyerMessage(
  senderId: string,
  receiverId: string,
  content: string
): Promise<Message> {
  if (!content.trim()) throw new Error("Le message ne peut pas être vide.");
  if (senderId === receiverId) throw new Error("Impossible de s'envoyer un message à soi-même.");

  const { data, error } = await supabase
    .from("messages")
    .insert({ sender_id: senderId, receiver_id: receiverId, content: content.trim() })
    .select()
    .single();

  if (error) throw new Error(`Erreur envoi message : ${error.message}`);
  return data;
}

// ─── Récupérer la conversation entre deux utilisateurs ───────────────────────

export async function getConversation(
  userId: string,
  interlocuteurId: string,
  page = 1,
  pageSize = 50
): Promise<Message[]> {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .or(
      `and(sender_id.eq.${userId},receiver_id.eq.${interlocuteurId}),and(sender_id.eq.${interlocuteurId},receiver_id.eq.${userId})`
    )
    .order("created_at", { ascending: true })
    .range(from, to);

  if (error) throw new Error(`Erreur récupération conversation : ${error.message}`);
  return data ?? [];
}

// ─── Lister toutes les conversations d'un utilisateur ────────────────────────
// Retourne le dernier message de chaque conversation unique

export async function getConversations(userId: string): Promise<Message[]> {
  // On récupère tous les messages envoyés ou reçus, triés du plus récent
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Erreur liste conversations : ${error.message}`);

  // Déduplique : un seul message par interlocuteur (le plus récent)
  const seen = new Set<string>();
  const conversations: Message[] = [];

  for (const message of data ?? []) {
    const interlocuteurId =
      message.sender_id === userId ? message.receiver_id : message.sender_id;

    if (!seen.has(interlocuteurId)) {
      seen.add(interlocuteurId);
      conversations.push(message);
    }
  }

  return conversations;
}

// ─── Compter les messages non lus d'un utilisateur ───────────────────────────
// Note : nécessite une colonne "is_read" (bool) dans la table messages.
// Si vous ne l'avez pas encore, ajoutez-la à votre schéma Supabase.

export async function getNombreMessagesNonLus(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from("messages")
    .select("*", { count: "exact", head: true })
    .eq("receiver_id", userId)
    .eq("is_read", false);

  if (error) return 0;
  return count ?? 0;
}

// ─── Marquer une conversation comme lue ──────────────────────────────────────

export async function marquerConversationCommeLue(
  userId: string,
  interlocuteurId: string
): Promise<void> {
  const { error } = await supabase
    .from("messages")
    .update({ is_read: true })
    .eq("receiver_id", userId)
    .eq("sender_id", interlocuteurId)
    .eq("is_read", false);

  if (error) throw new Error(`Erreur marquage lecture : ${error.message}`);
}

// ─── Supprimer un message (par l'expéditeur uniquement) ──────────────────────

export async function supprimerMessage(
  messageId: string,
  senderId: string
): Promise<void> {
  const { error } = await supabase
    .from("messages")
    .delete()
    .eq("id", messageId)
    .eq("sender_id", senderId);

  if (error) throw new Error(`Erreur suppression message : ${error.message}`);
}
