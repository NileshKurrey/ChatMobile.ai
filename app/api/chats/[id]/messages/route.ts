import { NextResponse } from "next/server";
import {
  convertToModelMessages,
  createIdGenerator,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { prisma } from "@/lib/db";
import { requireUser } from "@/features/auth/actions/require-user";
import { loadChatMessages, saveChatMessages } from "@/features/ai/actions/chat-store";
import { getChatModel } from "@/features/ai/utils/model";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/chats/[id]/messages — Low-latency streaming AI response endpoint.
 *
 * - Verifies chat ownership before streaming.
 * - Saves user message non-blocking before stream starts.
 * - Saves assistant message only after streaming completes via onEnd.
 */
export async function POST(request: Request, props: RouteParams) {
  try {
    const { id: chatId } = await props.params;
    const user = await requireUser();
    console.log(`[app/api/chats/[id]/messages/route.ts] Received streaming request | Chat ID: ${chatId}`);

    const body = await request.json().catch(() => ({}));
    const { content } = body;

    if (!content || typeof content !== "string") {
      return NextResponse.json({ success: false, error: "Content is required" }, { status: 400 });
    }

    // Parallel: verify chat ownership + load previous messages
    const [chat, previousMessages] = await Promise.all([
      prisma.chat.findFirst({
        where: { id: chatId, userId: user.id },
        select: { id: true, userId: true, modelUsed: true, title: true },
      }),
      loadChatMessages(chatId),
    ]);

    if (!chat) {
      console.warn(`[app/api/chats/[id]/messages/route.ts] Chat not found or unauthorized | Chat ID: ${chatId}`);
      return NextResponse.json({ success: false, error: "Chat not found" }, { status: 404 });
    }

    const userMessageId = `msg_${Date.now()}`;
    const userMessage = {
      id: userMessageId,
      role: "user" as const,
      content: content.trim(),
      parts: [{ type: "text" as const, text: content.trim() }],
    };

    const messages = [...previousMessages, userMessage];

    // Save user message non-blocking — don't wait before starting stream
    saveChatMessages(chatId, [userMessage]).catch((err) =>
      console.error("[app/api/chats/[id]/messages/route.ts] Background user message save error:", err)
    );

    const systemPrompt = `You are ChaiGPT, an expert AI pair-programmer and mobile engineering tutor specializing in React Native, Expo Router v3, native iOS/Android builds, EAS, Reanimated v3, and mobile system architecture.

## Guidelines
- Provide production-grade, clean, and well-structured code snippets.
- Use Markdown formatting for all answers. Always include language identifiers in code blocks (e.g. tsx, bash, json).
- Keep explanations clear, scannable, and developer-focused.
- Respond in the same language the user uses.

Today's date is ${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}.`;

    console.log(`[app/api/chats/[id]/messages/route.ts] Initiating streamText -> Model: "${chat.modelUsed}" | History count: ${messages.length}`);

    const result = streamText({
      model: getChatModel(chat.modelUsed),
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        originalMessages: messages,
        generateMessageId: createIdGenerator({ prefix: "msg", size: 16 }),
        onEnd: async ({ messages: finalMessages }) => {
          console.log(`[app/api/chats/[id]/messages/route.ts] Stream finished | Persisting assistant response for Chat ID: ${chatId}`);
          try {
            await saveChatMessages(chatId, finalMessages, { updateTitle: false });
          } catch (error) {
            console.error("[app/api/chats/[id]/messages/route.ts] Error saving final chat messages:", error);
          }
        },
      }),
    });
  } catch (error) {
    console.error("[app/api/chats/[id]/messages/route.ts] Exception in POST handler:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send message" },
      { status: 500 }
    );
  }
}
