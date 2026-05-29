// app/our-components/Messages/types.ts
export interface Conversation {
  userId: string;            // UUID de l'autre utilisateur
  username: string;
  avatarUrl: string | null;
  lastMessage: string;
  lastMessageDate: string;   // ISO
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
}