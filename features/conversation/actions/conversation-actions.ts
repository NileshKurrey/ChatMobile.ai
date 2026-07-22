"use server";

import { prisma } from "@/lib/db";
import { requireUser } from "@/features/auth/actions/require-user";

/**
 * Fetches all conversations for the authenticated user, ordered by pinned status and last updated time.
 */
export async function getUserConversations() {
  const user = await requireUser();

  return prisma.chat.findMany({
    where: { userId: user.id },
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      title: true,
      modelUsed: true,
      isPinned: true,
      topic: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: { messages: true },
      },
    },
  });
}

/**
 * Creates a new conversation for the authenticated user.
 */
export async function createConversation(data?: { title?: string; modelUsed?: string }) {
  const user = await requireUser();

  return prisma.chat.create({
    data: {
      userId: user.id,
      title: data?.title || "New Mobile Dev Chat",
      modelUsed: data?.modelUsed || "gemini-3.6-flash",
    },
  });
}

/**
 * Fetches a single conversation by ID with its messages.
 */
export async function getConversationById(id: string) {
  const user = await requireUser();

  return prisma.chat.findFirst({
    where: { id, userId: user.id },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

/**
 * Updates a conversation's title, pinned status, or model.
 */
export async function updateConversation(
  id: string,
  data: { title?: string; isPinned?: boolean; modelUsed?: string }
) {
  const user = await requireUser();

  const updateData: Record<string, any> = {};
  if (data.title !== undefined) updateData.title = data.title.trim();
  if (data.isPinned !== undefined) updateData.isPinned = data.isPinned;
  if (data.modelUsed !== undefined) updateData.modelUsed = data.modelUsed;

  const result = await prisma.chat.updateMany({
    where: { id, userId: user.id },
    data: updateData,
  });

  return result.count > 0;
}

/**
 * Deletes a conversation by ID for the authenticated user.
 */
export async function deleteConversation(id: string) {
  const user = await requireUser();

  const result = await prisma.chat.deleteMany({
    where: { id, userId: user.id },
  });

  return result.count > 0;
}
