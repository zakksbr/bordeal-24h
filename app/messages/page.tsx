'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
import { Home } from 'lucide-react';
import ConversationList from '@/app/our-components/Messages/ConversationList';
import MessageThread from '@/app/our-components/Messages/MessageThread';
import MessageInput from '@/app/our-components/Messages/MessageInput';
import type { Conversation, Message } from '@/app/our-components/Messages/types';

const CURRENT_USER_ID = 'aaaaaaaa-1234-5678-1234-567812345678';

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingConv, setLoadingConv] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // 1. Charger les conversations
  useEffect(() => {
    const fetchConversations = async () => {
      setLoadingConv(true);
      const { data, error } = await supabase
        .from('messages')
        .select(
          `id, content, created_at, sender_id, receiver_id,
           sender:profiles!messages_sender_id_fkey(username, avatar_url),
           receiver:profiles!messages_receiver_id_fkey(username, avatar_url)`
        )
        .or(`sender_id.eq.${CURRENT_USER_ID},receiver_id.eq.${CURRENT_USER_ID}`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error(error);
        setLoadingConv(false);
        return;
      }

      const grouped: Record<string, Conversation> = {};
      (data || []).forEach((msg: any) => {
        const otherId =
          msg.sender_id === CURRENT_USER_ID ? msg.receiver_id : msg.sender_id;
        const otherProfile =
          msg.sender_id === CURRENT_USER_ID ? msg.receiver : msg.sender;

        if (!grouped[otherId]) {
          grouped[otherId] = {
            userId: otherId,
            username: otherProfile?.username || 'Utilisateur inconnu',
            avatarUrl: otherProfile?.avatar_url || null,
            lastMessage: msg.content,
            lastMessageDate: msg.created_at,
          };
        }
      });

      setConversations(Object.values(grouped));
      setLoadingConv(false);
    };

    fetchConversations();
  }, []);

  // 2. Charger les messages de la conversation sélectionnée + Realtime
  useEffect(() => {
    if (!selectedUserId) return;

    const fetchMessages = async () => {
      setLoadingMessages(true);
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(
          `and(sender_id.eq.${CURRENT_USER_ID},receiver_id.eq.${selectedUserId}),and(sender_id.eq.${selectedUserId},receiver_id.eq.${CURRENT_USER_ID})`
        )
        .order('created_at', { ascending: true });

      if (error) console.error(error);
      else setMessages(data || []);

      setLoadingMessages(false);
    };

    fetchMessages();

    // Canal Realtime pour les nouveaux messages reçus dans cette conversation
    const channel = supabase
      .channel(`messages-${selectedUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${CURRENT_USER_ID},sender_id=eq.${selectedUserId}`,
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => [...prev, newMsg]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedUserId]);

  // 3. Envoyer un message (ajout optimiste + insertion base)
  const handleSend = async (content: string) => {
    if (!selectedUserId || !content.trim()) return;

    const tempId = `temp-${Date.now()}`;

    // Ajout optimiste dans le state local
    const optimisticMsg: Message = {
      id: tempId,
      sender_id: CURRENT_USER_ID,
      receiver_id: selectedUserId,
      content: content.trim(),
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    // Insertion réelle dans la base
    const { error } = await supabase.from('messages').insert({
      sender_id: CURRENT_USER_ID,
      receiver_id: selectedUserId,
      content: content.trim(),
    });

    if (error) {
      console.error(error);
      // Supprimer le message optimiste en cas d'échec
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    }
  };

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Barre supérieure avec Accueil */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
        <Link
          href="/"
          className="flex items-center text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
        >
          <Home className="h-4 w-4 mr-1" />
          Accueil
        </Link>
        <h1 className="text-lg font-semibold text-gray-900">Messages</h1>
        <div className="w-16" /> {/* pour équilibrer l'espace */}
      </header>

      {/* Zone principale */}
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 border-r border-gray-200 bg-white">
          <ConversationList
            conversations={conversations}
            loading={loadingConv}
            selectedUserId={selectedUserId}
            onSelect={setSelectedUserId}
          />
        </aside>
        <main className="flex flex-1 flex-col">
          {selectedUserId ? (
            <>
              <MessageThread
                messages={messages}
                currentUserId={CURRENT_USER_ID}
                loading={loadingMessages}
              />
              <MessageInput onSend={handleSend} />
            </>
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