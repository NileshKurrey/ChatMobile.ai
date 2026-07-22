import { syncUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/chats/[id]/messages - Send a user message and get AI response
export async function POST(request: Request, props: RouteParams) {
  try {
    const { id: chatId } = await props.params;
    const user = await syncUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // Verify chat ownership
    const chat = await prisma.chat.findFirst({
      where: { id: chatId, userId: user.id },
    });

    if (!chat) {
      return NextResponse.json({ success: false, error: "Chat not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const { content } = body;

    if (!content || typeof content !== "string") {
      return NextResponse.json({ success: false, error: "Content is required" }, { status: 400 });
    }

    // 1. Create the user message in database
    const userMessage = await prisma.message.create({
      data: {
        chatId,
        role: "user",
        content: content.trim(),
        modelUsed: chat.modelUsed,
      },
    });

    // 2. Fetch recent conversation messages for context (last 10 messages)
    const recentMessages = await prisma.message.findMany({
      where: { chatId },
      orderBy: { createdAt: "asc" },
      take: 12,
    });

    // 3. Prepare message array for Vercel AI SDK
    const sdkMessages = recentMessages.map((msg) => ({
      role: msg.role as "user" | "assistant" | "system",
      content: msg.content,
    }));

    // 4. Generate AI response from Google Gemini
    let aiResponseText = "";
    try {
      const systemInstruction = `You are a world-class mobile software engineer and tutor specializing in React Native, Expo Router, native builds (iOS/Android), EAS, Reanimated, gesture handling, and mobile system design.
Provide extremely detailed, clean, and production-ready code examples where relevant.
Use Markdown formatting. Wrap all code snippets in code blocks with the correct language (e.g. tsx, bash, json).
Adhere strictly to modern React Native and Expo standards (e.g. Expo Router v3, Reanimated v3, TypeScript).`;

      const response = await generateText({
        model: google("gemini-1.5-flash"),
        system: systemInstruction,
        messages: sdkMessages,
      });

      aiResponseText = response.text;
    } catch (aiError) {
      console.error("Error generating text from Gemini API:", aiError);
      aiResponseText = "I encountered an issue generating a response from the AI. Please verify your API keys or try again shortly.";
    }

    // 5. Create assistant message in database
    const assistantMessage = await prisma.message.create({
      data: {
        chatId,
        role: "assistant",
        content: aiResponseText,
        modelUsed: chat.modelUsed,
      },
    });

    // Update the chat's updatedAt timestamp
    await prisma.chat.update({
      where: { id: chatId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      userMessage,
      assistantMessage,
    });
  } catch (error) {
    console.error("Error handling chat message:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send message" },
      { status: 500 }
    );
  }
}
