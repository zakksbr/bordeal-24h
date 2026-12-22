"use client";

import { useEffect, useRef } from 'react';
import type { Message } from './types';

interface Props {
  messages: Message[];
  currentUserId: string;
  loading: boolean;
}

export default function MessageThread({ messages, currentUserId, loading }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) {
    return <div className="flex flex-1 items-center justify-center text-gray-500">Chargement...</div>;
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center text-gray-500">
        Aucun message. Envoyez le premier !
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 overflow-y-auto p-6">
      {messages.map((msg) => {
        const isMine = msg.sender_id === currentUserId;
        return (
          <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                isMine ? 'bg-indigo-600 text-white' : 'bg-white text-gray-900 shadow-sm'
              }`}
            >
              <p className="text-sm">{msg.content}</p>
              <time className={`mt-1 block text-xs ${isMine ? 'text-indigo-200' : 'text-gray-400'}`}>
                {new Date(msg.created_at).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </time>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}