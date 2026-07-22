import { syncUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// PATCH /api/messages/[id] - Update message feedback (like/dislike)
export async function PATCH(request: Request, props: RouteParams) {
  try {
    const { id } = await props.params;
    const user = await syncUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { feedback } = body; // 'like', 'dislike', or null

    if (feedback !== undefined && feedback !== null && feedback !== "like" && feedback !== "dislike") {
      return NextResponse.json(
        { success: false, error: "Feedback must be 'like', 'dislike', or null" },
        { status: 400 }
      );
    }

    // Verify message ownership through Chat
    const message = await prisma.message.findUnique({
      where: { id },
      include: {
        chat: true,
      },
    });

    if (!message || message.chat.userId !== user.id) {
      return NextResponse.json({ success: false, error: "Message not found" }, { status: 404 });
    }

    const updatedMessage = await prisma.message.update({
      where: { id },
      data: { feedback },
    });

    return NextResponse.json({ success: true, message: updatedMessage });
  } catch (error) {
    console.error("Error updating message feedback:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update feedback" },
      { status: 500 }
    );
  }
}
