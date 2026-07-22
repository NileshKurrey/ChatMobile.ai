"use server";

import { prisma } from "@/lib/db";
import type { UIMessage } from "ai";

/**
 * Loads stored chat messages for a conversation formatted for the AI SDK.
 *
 * @param id - Conversation / Chat ID
 * @returns Array of UIMessage objects compatible with Vercel AI SDK
 */
export async function loadChatMessages(id: string): Promise<UIMessage[]> {
  const dbMessages = await prisma.message.findMany({
    where: { chatId: id },
    orderBy: { createdAt: "asc" },
  });

  return dbMessages.map((msg) => ({
    id: msg.id,
    role: msg.role as "user" | "assistant" | "system",
    content: msg.content,
    parts: [
      {
        type: "text",
        text: msg.content,
      },
    ],
    createdAt: msg.createdAt,
  }));
}

/**
 * Saves or updates chat messages for a conversation in the database.
 *
 * @param id - Conversation / Chat ID
 * @param messages - List of UIMessages to persist
 * @param options - Optional flags (e.g. updateTitle)
 */
export async function saveChatMessages(
  id: string,
  messages: UIMessage[] | any[],
  options?: { updateTitle?: boolean }
): Promise<void> {
  if (!messages || messages.length === 0) return;

  for (const msg of messages) {
    let textContent = "";

    if (typeof msg.content === "string") {
      textContent = msg.content;
    } else if (Array.isArray(msg.parts)) {
      textContent = msg.parts
        .filter((part: any) => part.type === "text" && typeof part.text === "string")
        .map((part: any) => part.text)
        .join("\n");
    }

    if (!textContent) {
      continue;
    }

    const messageId = msg.id || `msg_${Math.random().toString(36).slice(2, 10)}`;
    const role = (msg.role as string) || "assistant";

    await prisma.message.upsert({
      where: { id: messageId },
      update: {
        content: textContent,
        role: role,
      },
      create: {
        id: messageId,
        chatId: id,
        role: role,
        content: textContent,
      },
    });
  }

  await prisma.chat
    .update({
      where: { id },
      data: { updatedAt: new Date() },
    })
    .catch(() => {
      // Ignore error if chat record was concurrently deleted
    });
}
