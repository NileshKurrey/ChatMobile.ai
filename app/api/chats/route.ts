import { syncUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET /api/chats - Fetch all chats for the current user
export async function GET() {
  try {
    const user = await syncUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const chats = await prisma.chat.findMany({
      where: { userId: user.id },
      orderBy: [
        { isPinned: "desc" },
        { updatedAt: "desc" }
      ],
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

    return NextResponse.json({ success: true, chats });
  } catch (error) {
    console.error("Error fetching chats:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch chat history" },
      { status: 500 }
    );
  }
}

// POST /api/chats - Create a new chat session
export async function POST(request: Request) {
  try {
    const user = await syncUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const title = body?.title || "New Mobile Dev Chat";
    const modelUsed = body?.modelUsed || "Chai Mobile v1.5";

    const chat = await prisma.chat.create({
      data: {
        title,
        userId: user.id,
        modelUsed,
      },
    });

    return NextResponse.json({ success: true, chat }, { status: 201 });
  } catch (error) {
    console.error("Error creating chat:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create new chat" },
      { status: 500 }
    );
  }
}

