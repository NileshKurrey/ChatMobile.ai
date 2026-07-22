"use server";

import { prisma } from "@/lib/db";
import { requireUser } from "@/features/auth/actions/require-user";

/**
 * Updates user feedback ('like', 'dislike', or null) for a specific message.
 */
export async function updateMessageFeedback(
  messageId: string,
  feedback: "like" | "dislike" | null
) {
  const user = await requireUser();

  const message = await prisma.message.findUnique({
    where: { id: messageId },
    include: { chat: true },
  });

  if (!message || message.chat.userId !== user.id) {
    return null;
  }

  return prisma.message.update({
    where: { id: messageId },
    data: { feedback },
  });
}

/**
 * Gets all messages for a specific conversation.
 */
export async function getMessagesByChatId(chatId: string) {
  const user = await requireUser();

  const chat = await prisma.chat.findFirst({
    where: { id: chatId, userId: user.id },
  });

  if (!chat) return null;

  return prisma.message.findMany({
    where: { chatId },
    orderBy: { createdAt: "asc" },
  });
}
