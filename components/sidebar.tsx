"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  MessageSquare,
  Plus,
  Mic,
  Volume2,
  Coffee,
  Smartphone,
  Trash2,
  Edit3,
  Check,
  X,
  Search,
  Sparkles,
  Loader2,
} from "lucide-react";
import { UserButton, SignInButton, ClerkLoaded, ClerkLoading, useUser } from "@clerk/nextjs";
import { useUI } from "@/store/use-ui-store";
import { ThemeToggle } from "@/components/theme-toggle";
import { toast } from "sonner";

export interface ChatItem {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  _count?: { messages: number };
}

export function Sidebar() {
  const { isVoiceMode, setIsVoiceMode, toggleVoiceMode, isMobileSidebarOpen, closeMobileSidebar } = useUI();
  const { isSignedIn, user } = useUser();
  const queryClient = useQueryClient();

  const router = useRouter();
  const params = useParams();
  const activeChatId = params?.id as string | undefined;

  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  // TanStack Query for loading/caching chat history lists
  const { data: chats = [], isLoading: loading } = useQuery<ChatItem[]>({
    queryKey: ["chats"],
    queryFn: async () => {
      const res = await fetch("/api/chats");
      const data = await res.json();
      return data.success && Array.isArray(data.chats) ? data.chats : [];
    },
  });

  // Exit voice mode and close mobile sidebar on navigation
  const handleNavClick = () => {
    closeMobileSidebar();
    if (isVoiceMode) {
      setIsVoiceMode(false);
    }
  };

  // Create new chat
  const handleCreateChat = async () => {
    if (creating) return;
    try {
      setCreating(true);
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "New Mobile Dev Chat" }),
      });
      const data = await res.json();
      if (data.success && data.chat?.id) {
        // Invalidate cache to sync instant list update
        await queryClient.invalidateQueries({ queryKey: ["chats"] });
        toast.success("New conversation created!");
        if (isVoiceMode) setIsVoiceMode(false);
        router.push(`/chat/${data.chat.id}`);
        closeMobileSidebar();
      } else {
        toast.error("Could not create new chat. Please try again.");
      }
    } catch (err) {
      console.error("Failed to create chat:", err);
      toast.error("Network error while creating chat.");
    } finally {
      setCreating(false);
    }
  };

  // Delete chat
  const handleDeleteChat = async (e: React.SyntheticEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (deletingId === id) return;
    if (!confirm("Are you sure you want to delete this chat history?")) return;

    try {
      setDeletingId(id);
      const res = await fetch(`/api/chats/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        // Invalidate cache to sync instant list update
        await queryClient.invalidateQueries({ queryKey: ["chats"] });
        toast.success("Chat conversation deleted.");
        if (activeChatId === id) {
          if (isVoiceMode) setIsVoiceMode(false);
          router.push("/");
        }
      } else {
        toast.error(data.error || "Failed to delete chat.");
      }
    } catch (err) {
      console.error("Failed to delete chat:", err);
      toast.error("Error deleting conversation.");
    } finally {
      setDeletingId(null);
    }
  };

  // Start Editing Title
  const startEditing = (e: React.SyntheticEvent, chat: ChatItem) => {
    e.stopPropagation();
    e.preventDefault();
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };

  // Save Title
  const handleSaveTitle = async (e: React.SyntheticEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!editTitle.trim() || savingId === id) return;

    try {
      setSavingId(id);
      const res = await fetch(`/api/chats/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        // Invalidate cache to sync instant list update
        await queryClient.invalidateQueries({ queryKey: ["chats"] });
        setEditingId(null);
        toast.success("Chat title updated!");
      } else {
        toast.error("Failed to rename chat.");
      }
    } catch (err) {
      console.error("Failed to rename chat:", err);
      toast.error("Error updating title.");
    } finally {
      setSavingId(null);
    }
  };

  const filteredChats = chats.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-72 bg-zinc-900 dark:bg-zinc-950 text-zinc-100 flex flex-col border-r border-zinc-800/80 transform transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
        isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* 1. Header & Logo */}
      <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 group cursor-pointer"
          onClick={handleNavClick}
        >
          <div className="w-9 h-9 rounded-md bg-zinc-800 border border-zinc-700/80 flex items-center justify-center text-white shadow-xs group-hover:border-zinc-500 transition-colors">
            <Coffee className="w-5 h-5 text-amber-500" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 font-semibold text-sm tracking-tight text-white">
              <span>chaiwithmobile</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-800 border border-zinc-700/80 text-zinc-300 font-mono">
                .ai
              </span>
            </div>
            <span className="text-[11px] text-zinc-400 flex items-center gap-1 font-medium">
              <Smartphone className="w-3 h-3 text-zinc-400" />
              Expo & React Native Tutor
            </span>
          </div>
        </Link>
        <button
          onClick={closeMobileSidebar}
          className="md:hidden p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800/80 cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 2. Mode Switcher (Voice vs Text) */}
      <div className="p-3">
        <button
          onClick={toggleVoiceMode}
          suppressHydrationWarning
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md border text-xs font-medium transition-all duration-200 shadow-xs cursor-pointer ${
            isVoiceMode
              ? "bg-emerald-950/90 border-emerald-500/60 text-emerald-300 shadow-emerald-950/40 ring-1 ring-emerald-500/30"
              : "bg-zinc-800/90 hover:bg-zinc-800 border-zinc-700/80 text-zinc-200 hover:border-zinc-600"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                isVoiceMode
                  ? "bg-emerald-50 text-zinc-950 animate-pulse"
                  : "bg-zinc-700 text-zinc-300"
              }`}
            >
              {isVoiceMode ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4 text-emerald-400" />
              )}
            </div>
            <div className="flex flex-col text-left">
              <span className="font-semibold">
                {isVoiceMode ? "Voice Mode Active" : "Switch to Voice"}
              </span>
              <span className="text-[10px] text-zinc-400">
                {isVoiceMode ? "ChatGPT-style voice active" : "Hands-free audio mentor"}
              </span>
            </div>
          </div>
          <div
            className={`w-2 h-2 rounded-full ${
              isVoiceMode ? "bg-emerald-400 animate-ping" : "bg-zinc-600"
            }`}
          />
        </button>
      </div>

      {/* 3. Action Buttons (+ New Chat & Search) */}
      <div className="px-3 pb-2 space-y-2">
        <button
          onClick={handleCreateChat}
          disabled={creating}
          suppressHydrationWarning
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-black dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 border border-zinc-700/80 dark:border-zinc-300 text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {creating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-zinc-300 dark:text-zinc-700" />
              <span>Creating List...</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>New Chat</span>
            </>
          )}
        </button>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search history..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            suppressHydrationWarning
            className="w-full pl-8 pr-3 py-1.5 bg-zinc-800/80 border border-zinc-700/80 rounded-md text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
          />
        </div>
      </div>

      {/* 4. Chat List History */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1 custom-scrollbar">
        <div className="px-2 py-1.5 flex items-center justify-between text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
          <span>Recent Conversations</span>
          <span className="text-zinc-500 text-[10px] font-mono">
            {filteredChats.length}
          </span>
        </div>

        {loading ? (
          <div className="space-y-2 p-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-8 bg-zinc-800/60 rounded-md animate-pulse border border-zinc-700/40"
              />
            ))}
          </div>
        ) : filteredChats.length === 0 ? (
          <div className="p-4 text-center text-xs text-zinc-500">
            {searchQuery ? "No matching chats" : "No chats yet. Start a new one!"}
          </div>
        ) : (
          filteredChats.map((chat) => {
            const isActive = activeChatId === chat.id;
            const isDeleting = deletingId === chat.id;
            const isSaving = savingId === chat.id;

            if (editingId === chat.id) {
              return (
                <div
                  key={chat.id}
                  className="flex items-center gap-1.5 p-1.5 rounded-md bg-zinc-800 border border-zinc-600 shadow-xs"
                >
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 bg-zinc-900 px-2 py-1 text-xs text-white rounded border border-zinc-700 focus:outline-none focus:border-zinc-500"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveTitle(e, chat.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                  />
                  <button
                    onClick={(e) => handleSaveTitle(e, chat.id)}
                    disabled={isSaving}
                    className="p-1 hover:text-emerald-400 text-zinc-300 disabled:opacity-50 cursor-pointer"
                  >
                    {isSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="p-1 hover:text-rose-400 text-zinc-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            }

            return (
              <Link
                key={chat.id}
                href={`/chat/${chat.id}`}
                onClick={handleNavClick}
                className={`group relative flex items-center justify-between px-3 py-2 rounded-md text-xs transition-all cursor-pointer ${
                  isActive
                    ? "bg-zinc-800 text-white font-medium shadow-xs border border-zinc-700/80"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2.5 truncate min-w-0 pr-2">
                  <MessageSquare
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? "text-emerald-400" : "text-zinc-500"
                    }`}
                  />
                  <span className="truncate">{chat.title}</span>
                </div>

                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity shrink-0">
                  <button
                    onClick={(e) => startEditing(e, chat)}
                    className="p-1 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700/80 rounded transition-colors cursor-pointer"
                    title="Rename"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteChat(e, chat.id)}
                    disabled={isDeleting}
                    className="p-1 text-zinc-400 hover:text-rose-400 hover:bg-zinc-700/80 rounded transition-colors disabled:opacity-50 cursor-pointer"
                    title="Delete"
                  >
                    {isDeleting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </Link>
            );
          })
        )}
      </div>

      {/* 5. User Profile & Theme Toggle Footer */}
      <div className="p-3 border-t border-zinc-800/80 bg-zinc-900/80 dark:bg-zinc-950/60 flex items-center justify-between gap-2">
        <ClerkLoaded>
          {isSignedIn ? (
            <div className="flex items-center gap-2 truncate">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8 rounded-md border border-zinc-700/80 cursor-pointer",
                  },
                }}
              />
              <div className="flex flex-col text-xs truncate max-w-[100px] sm:max-w-[110px]">
                <span className="font-medium text-zinc-200 truncate">
                  {user?.fullName || user?.firstName || "Mobile Learner"}
                </span>
                <span className="text-[10px] text-zinc-400">Active</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <SignInButton mode="modal">
                <button
                  suppressHydrationWarning
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Sign In
                </button>
              </SignInButton>
            </div>
          )}
        </ClerkLoaded>
        <ClerkLoading>
          <div className="h-8 w-24 bg-zinc-800/50 rounded-md animate-pulse" />
        </ClerkLoading>

        <ThemeToggle />
      </div>
    </aside>
  );
}
