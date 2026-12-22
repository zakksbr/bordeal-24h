import { redirect } from "next/navigation";
import ConversationList from "@/app/our-components/Messages/ConversationList";
import Conversation from "@/app/our-components/Messages/Conversation";
import { getConversations, getMessagesEntre } from "@/lib/messages";
import { getAnnonceById } from "@/lib/annonces";
import { getUserById } from "@/lib/users";
import { getCurrentUser } from "@/lib/session";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ avec?: string; annonce?: string }>;
}) {
  const { avec, annonce } = await searchParams;
  const user = await getCurrentUser();
  if (!user) {
    const retour = avec ? `/messages?avec=${avec}${annonce ? `&annonce=${annonce}` : ""}` : "/messages";
    redirect(`/sign-in?next=${encodeURIComponent(retour)}`);
  }

  const conversations = getConversations(user.id);
  const interlocuteur = avec && avec !== user.id ? getUserById(avec) : null;
  const annonceLiee = annonce ? getAnnonceById(annonce) : null;

  // Nouvelle conversation ouverte depuis « Contacter le vendeur »
  if (interlocuteur && !conversations.some((c) => c.userId === interlocuteur.id)) {
    conversations.unshift({
      userId: interlocuteur.id,
      username: `${interlocuteur.prenom} ${interlocuteur.nom}`.trim(),
      avatarUrl: null,
      lastMessage: annonceLiee ? `À propos de : ${annonceLiee.titre}` : "Nouvelle conversation",
      lastMessageDate: new Date().toISOString(),
    });
  }

  const messages = interlocuteur ? getMessagesEntre(user.id, interlocuteur.id) : [];

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col bg-gray-50">
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
        <h1 className="text-lg font-semibold text-gray-900">
          Messages
          {interlocuteur && <span className="font-normal text-gray-500"> avec {interlocuteur.prenom}</span>}
        </h1>
        {annonceLiee && (
          <span className="truncate text-sm text-gray-500">Annonce : {annonceLiee.titre}</span>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 overflow-y-auto border-r border-gray-200 bg-white">
          <ConversationList
            conversations={conversations}
            selectedUserId={interlocuteur?.id ?? null}
          />
        </aside>
        <main className="flex flex-1 flex-col">
          {interlocuteur ? (
            <Conversation
              messages={messages}
              currentUserId={user.id}
              otherUserId={interlocuteur.id}
              annonceId={annonceLiee?.id ?? null}
            />
          ) : (
            <div className="flex flex-1 items-center justify-center text-gray-400">
              Sélectionnez une conversation pour commencer
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
