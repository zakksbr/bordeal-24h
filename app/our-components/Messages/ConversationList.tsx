import type { Conversation } from './types';

interface Props {
  conversations: Conversation[];
  loading: boolean;
  selectedUserId: string | null;
  onSelect: (userId: string) => void;
}

export default function ConversationList({
  conversations,
  loading,
  selectedUserId,
  onSelect,
}: Props) {
  if (loading) {
    return <div className="p-4 text-center text-gray-500">Chargement...</div>;
  }

  if (conversations.length === 0) {
    return <div className="p-4 text-center text-gray-500">Aucune conversation</div>;
  }

  return (
    <ul className="divide-y divide-gray-100">
      {conversations.map((conv) => (
        <li key={conv.userId}>
          <button
            onClick={() => onSelect(conv.userId)}
            className={`flex w-full items-center gap-3 p-4 text-left hover:bg-gray-50 ${
              selectedUserId === conv.userId ? 'bg-indigo-50' : ''
            }`}
          >
            <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-gray-200">
              {conv.avatarUrl ? (
                <img
                  src={conv.avatarUrl}
                  alt={conv.username}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm font-medium text-gray-500">
                  {conv.username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900">{conv.username}</p>
              <p className="truncate text-xs text-gray-500">{conv.lastMessage}</p>
            </div>
            <time className="flex-shrink-0 text-xs text-gray-400">
              {formatTime(conv.lastMessageDate)}
            </time>
          </button>
        </li>
      ))}
    </ul>
  );
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const oneDay = 86400000;
  if (diff < oneDay)
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}