"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import MessageThread from "./MessageThread";
import MessageInput from "./MessageInput";
import { envoyer } from "@/app/actions/messages";
import type { Message } from "./types";

interface Props {
  messages: Message[];
  currentUserId: string;
  otherUserId: string;
  annonceId: string | null;
}

// Fil de discussion + saisie. On rafraîchit toutes les 5 s pour voir les réponses.
export default function Conversation({ messages, currentUserId, otherUserId, annonceId }: Props) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(timer);
  }, [router]);

  const handleSend = async (content: string) => {
    await envoyer(otherUserId, content, annonceId);
    router.refresh();
  };

  return (
    <>
      <MessageThread messages={messages} currentUserId={currentUserId} loading={false} />
      <MessageInput onSend={handleSend} />
    </>
  );
}
