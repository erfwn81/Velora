"use client";

import { useEffect } from "react";
import { ChatListPanel } from "@/components/chat/chat-list-panel";
import { ChatView } from "@/components/chat/chat-view";
import { useChatStore } from "@/lib/chat-store";

export default function ChatPage() {
  const conversations = useChatStore((s) => s.conversations);
  const currentId = useChatStore((s) => s.currentConversationId);
  const selectConversation = useChatStore((s) => s.selectConversation);
  const newConversation = useChatStore((s) => s.newConversation);

  // Ensure something to land on.
  useEffect(() => {
    if (conversations.length === 0) {
      newConversation();
    } else if (!currentId) {
      selectConversation(conversations[0].id);
    }
  }, [conversations, currentId, newConversation, selectConversation]);

  return (
    <div className="h-full flex">
      <div className="hidden md:flex">
        <ChatListPanel />
      </div>
      <div className="flex-1 min-w-0">
        {currentId ? <ChatView key={currentId} conversationId={currentId} /> : null}
      </div>
    </div>
  );
}
