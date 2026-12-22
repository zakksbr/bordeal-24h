import "server-only";
import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import { getUsersByIds } from "./users";

export type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  annonce_id: string | null;
  content: string;
  created_at: string;
};

export type Conversation = {
  userId: string;
  username: string;
  avatarUrl: string | null;
  lastMessage: string;
  lastMessageDate: string;
};

export function getConversations(userId: string): Conversation[] {
  const messages = getDb()
    .prepare(
      "SELECT * FROM messages WHERE sender_id = ? OR receiver_id = ? ORDER BY created_at DESC",
    )
    .all(userId, userId) as Message[];

  const dernierParInterlocuteur = new Map<string, Message>();
  for (const m of messages) {
    const autre = m.sender_id === userId ? m.receiver_id : m.sender_id;
    if (!dernierParInterlocuteur.has(autre)) dernierParInterlocuteur.set(autre, m);
  }

  const users = getUsersByIds([...dernierParInterlocuteur.keys()]);
  return [...dernierParInterlocuteur.entries()].map(([autre, m]) => {
    const u = users.get(autre);
    return {
      userId: autre,
      username: u ? `${u.prenom} ${u.nom}`.trim() || u.email : "Utilisateur supprimé",
      avatarUrl: null,
      lastMessage: m.content,
      lastMessageDate: m.created_at,
    };
  });
}

export function getMessagesEntre(userId: string, autreId: string): Message[] {
  return getDb()
    .prepare(
      `SELECT * FROM messages
       WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
       ORDER BY created_at ASC`,
    )
    .all(userId, autreId, autreId, userId)
    // node:sqlite renvoie des objets sans prototype : on les copie en objets simples
    .map((row) => ({ ...row }) as Message);
}

export function envoyerMessage(data: {
  senderId: string;
  receiverId: string;
  content: string;
  annonceId?: string | null;
}) {
  getDb()
    .prepare(
      "INSERT INTO messages (id, sender_id, receiver_id, annonce_id, content) VALUES (?, ?, ?, ?, ?)",
    )
    .run(randomUUID(), data.senderId, data.receiverId, data.annonceId ?? null, data.content);
}
