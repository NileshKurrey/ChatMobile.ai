import { create } from "zustand";

export interface MessageItem {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  feedback?: "like" | "dislike" | null;
  createdAt?: string;
}

interface ChatState {
  messages: MessageItem[];
  input: string;
  isGenerating: boolean;
  activeAssistantId: string | null;
  copiedId: string | null;
  isUserScrolledUp: boolean;

  setMessages: (messages: MessageItem[] | ((prev: MessageItem[]) => MessageItem[])) => void;
  setInput: (input: string) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  setActiveAssistantId: (id: string | null) => void;
  setCopiedId: (id: string | null) => void;
  setIsUserScrolledUp: (isUserScrolledUp: boolean) => void;
  resetChatState: (initialMessages?: MessageItem[]) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  input: "",
  isGenerating: false,
  activeAssistantId: null,
  copiedId: null,
  isUserScrolledUp: false,

  setMessages: (messages) =>
    set((state) => ({
      messages: typeof messages === "function" ? messages(state.messages) : messages,
    })),
  setInput: (input) => set({ input }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  setActiveAssistantId: (activeAssistantId) => set({ activeAssistantId }),
  setCopiedId: (copiedId) => set({ copiedId }),
  setIsUserScrolledUp: (isUserScrolledUp) => set({ isUserScrolledUp }),
  resetChatState: (initialMessages = []) =>
    set({
      messages: initialMessages,
      input: "",
      isGenerating: false,
      activeAssistantId: null,
      copiedId: null,
      isUserScrolledUp: false,
    }),
}));
