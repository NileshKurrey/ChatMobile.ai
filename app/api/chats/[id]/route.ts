import { syncUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/chats/[id] - Get chat by ID with messages
export async function GET(request: Request, props: RouteParams) {
  try {
    const { id } = await props.params;
    const user = await syncUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const chat = await prisma.chat.findFirst({
      where: { id, userId: user.id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!chat) {
      return NextResponse.json({ success: false, error: "Chat not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, chat });
  } catch (error) {
    console.error("Error fetching single chat:", error);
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
    const user = await syncUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { title, isPinned, modelUsed } = body;

    const updateData: Record<string, any> = {};
    if (title !== undefined && typeof title === "string") {
      updateData.title = title.trim();
    }
    if (isPinned !== undefined && typeof isPinned === "boolean") {
      updateData.isPinned = isPinned;
    }
    if (modelUsed !== undefined && typeof modelUsed === "string") {
      updateData.modelUsed = modelUsed;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "No fields to update provided" },
        { status: 400 }
      );
    }

    const updatedChat = await prisma.chat.updateMany({
      where: { id, userId: user.id },
      data: updateData,
    });

    if (updatedChat.count === 0) {
      return NextResponse.json({ success: false, error: "Chat not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Chat updated successfully" });
  } catch (error) {
    console.error("Error updating chat:", error);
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
    const user = await syncUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const deleted = await prisma.chat.deleteMany({
      where: { id, userId: user.id },
    });

    if (deleted.count === 0) {
      return NextResponse.json({ success: false, error: "Chat not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Chat deleted" });
  } catch (error) {
    console.error("Error deleting chat:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete chat" },
      { status: 500 }
    );
  }
}

