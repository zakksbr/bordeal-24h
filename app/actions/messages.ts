"use server";

import { getCurrentUser } from "@/lib/session";
import { envoyerMessage } from "@/lib/messages";
import { getUserById } from "@/lib/users";

export async function envoyer(receiverId: string, content: string, annonceId?: string | null) {
  const user = await getCurrentUser();
  const texte = content.trim();
  if (!user || !texte || receiverId === user.id || !getUserById(receiverId)) return false;
  envoyerMessage({ senderId: user.id, receiverId, content: texte.slice(0, 2000), annonceId });
  return true;
}
