"use client";

import React, { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChatInterface } from "@/components/chat-interface";
import { Loader2 } from "lucide-react";

interface ChatPageProps {
  params: Promise<{ id: string }>;
}

export default function ChatDetailPage({ params }: ChatPageProps) {
  const { id } = use(params);

  // TanStack Query for caching and retrieving chat conversation details
  const { data: chat, isPending, error } = useQuery({
    queryKey: ["chat", id],
    queryFn: async () => {
      const res = await fetch(`/api/chats/${id}`);
      const data = await res.json();
      if (!data.success || !data.chat) {
        throw new Error(data.error || "Chat not found");
      }
      return data.chat;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // Keep conversations cached for 5 minutes
  });

  // Only show full-screen loader on initial mount when no cache exists
  if (isPending) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-500">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-400 mb-2" />
        <p className="text-xs font-medium">Loading chat history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-500 p-4">
        <p className="text-sm font-semibold text-rose-500 mb-2">
          {error instanceof Error ? error.message : "Failed to load chat"}
        </p>
        <a
          href="/"
          className="px-4 py-2 rounded-md bg-black text-white dark:bg-white dark:text-black text-xs font-medium"
        >
          Start New Chat
        </a>
      </div>
    );
  }

  return (
    <ChatInterface
      chatId={id}
      chatTitle={chat?.title || "Mobile Dev Chat"}
      modelUsed={chat?.modelUsed || "gemini-3.6-flash"}
      initialMessages={chat?.messages || []}
    />
  );
}
