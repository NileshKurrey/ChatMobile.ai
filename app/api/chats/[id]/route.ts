import { NextResponse } from "next/server";
import {
  getConversationById,
  updateConversation,
  deleteConversation,
} from "@/features/conversation/actions/conversation-actions";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/chats/[id] - Get chat by ID with messages
export async function GET(request: Request, props: RouteParams) {
  try {
    const { id } = await props.params;
    const chat = await getConversationById(id);

    if (!chat) {
      return NextResponse.json({ success: false, error: "Chat not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, chat });
  } catch (error) {
    console.error("[app/api/chats/[id]/route.ts] Error fetching single chat:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch chat" },
      { status: 500 }
    );
  }
}

// PATCH /api/chats/[id] - Update chat settings (title, isPinned, modelUsed)
export async function PATCH(request: Request, props: RouteParams) {
  try {
    const { id } = await props.params;
    const body = await request.json().catch(() => ({}));
    const { title, isPinned, modelUsed } = body;

    const updated = await updateConversation(id, { title, isPinned, modelUsed });

    if (!updated) {
      return NextResponse.json({ success: false, error: "Chat not found or no changes made" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Chat updated successfully" });
  } catch (error) {
    console.error("[app/api/chats/[id]/route.ts] Error updating chat:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update chat" },
      { status: 500 }
    );
  }
}

// DELETE /api/chats/[id] - Delete a chat
export async function DELETE(request: Request, props: RouteParams) {
  try {
    const { id } = await props.params;
    const deleted = await deleteConversation(id);

    if (!deleted) {
      return NextResponse.json({ success: false, error: "Chat not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Chat deleted" });
  } catch (error) {
    console.error("[app/api/chats/[id]/route.ts] Error deleting chat:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete chat" },
      { status: 500 }
    );
  }
}
