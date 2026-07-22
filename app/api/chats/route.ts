import { NextResponse } from "next/server";
import {
  getUserConversations,
  createConversation,
} from "@/features/conversation/actions/conversation-actions";

// GET /api/chats - Fetch all chats for the current user
export async function GET() {
  try {
    const chats = await getUserConversations();
    return NextResponse.json({ success: true, chats });
  } catch (error) {
    console.error("[app/api/chats/route.ts] Error fetching chats:", error);
    return NextResponse.json(
      { success: false, error: "Unauthorized or failed to fetch chats" },
      { status: 401 }
    );
  }
}

// POST /api/chats - Create a new chat session
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const chat = await createConversation({
      title: body?.title,
      modelUsed: body?.modelUsed,
    });

    return NextResponse.json({ success: true, chat }, { status: 201 });
  } catch (error) {
    console.error("[app/api/chats/route.ts] Error creating chat:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create new chat" },
      { status: 500 }
    );
  }
}
