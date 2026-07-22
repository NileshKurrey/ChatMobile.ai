import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useChatStore, MessageItem } from "@/store/use-chat-store";

export function useChatActions(
  chatId?: string,
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>
) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    messages,
    input,
    isGenerating,
    setMessages,
    setInput,
    setIsGenerating,
    setActiveAssistantId,
    setCopiedId,
  } = useChatStore();

  // 1. React Query Mutation for deleting a conversation
  const deleteChatMutation = useMutation({
    mutationFn: async (targetChatId: string) => {
      console.log(`[use-chat-actions.ts] Deleting chat ID: ${targetChatId}`);
      const res = await fetch(`/api/chats/${targetChatId}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to delete chat");
      return data;
    },
    onSuccess: (_, targetChatId) => {
      console.log(`[use-chat-actions.ts] Chat ID ${targetChatId} deleted successfully`);
      queryClient.invalidateQueries({ queryKey: ["chats"] });
      if (chatId === targetChatId) {
        router.push("/");
      }
    },
  });

  // 2. React Query Mutation for updating message feedback (thumbs up / down)
  const feedbackMutation = useMutation({
    mutationFn: async ({ messageId, feedback }: { messageId: string; feedback: "like" | "dislike" | null }) => {
      console.log(`[use-chat-actions.ts] Updating feedback for Message ID ${messageId} -> ${feedback}`);
      const res = await fetch(`/api/messages/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback }),
      });
      const data = await res.json();
      if (!data.success) throw new Error("Failed to set message feedback");
      return { messageId, feedback };
    },
    onSuccess: ({ messageId, feedback }) => {
      setMessages((prev) =>
        prev.map((msg) => (msg.id === messageId ? { ...msg, feedback } : msg))
      );
    },
  });

  /** Snap scroll to bottom ONLY if user is already near the bottom (within 150px). */
  const snapScrollToBottom = () => {
    const el = scrollContainerRef?.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 150) {
      el.scrollTop = el.scrollHeight;
    }
  };

  // 3. Send Message — Streaming via /api/chats/[id]/messages
  const sendMessage = async (promptOverride?: string) => {
    const query = (promptOverride || input).trim();
    if (!query || isGenerating) return;

    let activeChatId = chatId;
    const isNewChat = !activeChatId;

    if (isNewChat) {
      // Create a new chat record first so the streaming route can find it
      console.log(`[use-chat-actions.ts] No chatId present — creating new chat record...`);
      try {
        const res = await fetch("/api/chats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: query.slice(0, 50) }),
        });
        const data = await res.json();
        if (!data.success || !data.chat?.id) throw new Error("Failed to create new chat");
        activeChatId = data.chat.id;
        console.log(`[use-chat-actions.ts] New chat created | Chat ID: ${activeChatId}`);
      } catch (err) {
        console.error("[use-chat-actions.ts] Failed to create new chat:", err);
        setMessages((prev) => [
          ...prev,
          { id: `error-${Date.now()}`, role: "system", content: "⚠️ Failed to start a new chat. Please try again." },
        ]);
        return;
      }
    }

    console.log(`[use-chat-actions.ts] sendMessage triggered | Query: "${query.slice(0, 40)}..." | Chat ID: ${activeChatId} | isNew: ${isNewChat}`);
    setIsGenerating(true);

    try {
      const userMessage: MessageItem = {
        id: Date.now().toString(),
        role: "user",
        content: query,
        createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput("");

      const assistantId = `msg_${Date.now() + 1}`;
      setActiveAssistantId(assistantId);

      const placeholderAssistantMessage: MessageItem = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, placeholderAssistantMessage]);
      snapScrollToBottom();

      console.log(`[use-chat-actions.ts] Initiating POST /api/chats/${activeChatId}/messages...`);
      const response = await fetch(`/api/chats/${activeChatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: query }),
      });

      console.log(`[use-chat-actions.ts] Stream response status: ${response.status} ${response.statusText}`);

      if (!response.ok || !response.body) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server error ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let targetText = "";
      let displayedLength = 0;
      let streamBuffer = "";

      // Typewriter loop: 20ms ticks, 8-15 chars per tick for a fast, readable pace
      const typewriterInterval = setInterval(() => {
        if (displayedLength < targetText.length) {
          const remaining = targetText.length - displayedLength;
          // Burst more chars when far behind to avoid lag; ease to ~8 near end
          const step = remaining > 300 ? 15 : remaining > 80 ? 10 : 8;
          displayedLength = Math.min(displayedLength + step, targetText.length);
          const currentSlice = targetText.slice(0, displayedLength);

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId ? { ...msg, content: currentSlice } : msg
            )
          );

          // Only auto-scroll if user is near the bottom
          snapScrollToBottom();
        }
      }, 20);

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          streamBuffer += decoder.decode(value, { stream: true });
          const lines = streamBuffer.split("\n");
          streamBuffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            if (trimmed.startsWith("0:")) {
              const textPart = trimmed.slice(2);
              try {
                targetText += JSON.parse(textPart);
              } catch {
                targetText += textPart.replace(/^"(.*)"$/, "$1");
              }
            } else if (trimmed.startsWith("data: ")) {
              const dataContent = trimmed.slice(6);
              if (dataContent !== "[DONE]") {
                try {
                  const parsed = JSON.parse(dataContent);
                  if (typeof parsed === "string") {
                    targetText += parsed;
                  } else if (parsed.type === "text-delta" && parsed.textDelta) {
                    targetText += parsed.textDelta;
                  } else if (parsed.text) {
                    targetText += parsed.text;
                  } else if (parsed.delta) {
                    targetText += parsed.delta;
                  }
                } catch {
                  targetText += dataContent;
                }
              }
            } else if (
              !trimmed.startsWith("d:") &&
              !trimmed.startsWith("e:") &&
              !trimmed.startsWith("f:") &&
              !trimmed.startsWith("8:")
            ) {
              try {
                targetText += JSON.parse(trimmed);
              } catch {
                targetText += trimmed;
              }
            }
          }
        }

        console.log(`[use-chat-actions.ts] Stream reader completed | Total length: ${targetText.length} chars`);

        // Drain remaining typewriter chars at the same fast pace
        while (displayedLength < targetText.length) {
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
      } finally {
        clearInterval(typewriterInterval);
        // Commit final full text
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: targetText } : msg
          )
        );
      }

      queryClient.invalidateQueries({ queryKey: ["chats"] });
      if (isNewChat && activeChatId) {
        router.push(`/chat/${activeChatId}`);
      }
    } catch (err) {
      console.error("[use-chat-actions.ts] SendMessage Error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "system",
          content: "⚠️ Connection Issue: Unable to generate AI response. Please try again.",
        },
      ]);
    } finally {
      setIsGenerating(false);
      setActiveAssistantId(null);
    }
  };

  const copyMessage = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return {
    sendMessage,
    deleteChat: (targetId: string) => deleteChatMutation.mutate(targetId),
    isDeleting: deleteChatMutation.isPending,
    updateFeedback: (messageId: string, feedback: "like" | "dislike" | null) =>
      feedbackMutation.mutate({ messageId, feedback }),
    copyMessage,
  };
}
