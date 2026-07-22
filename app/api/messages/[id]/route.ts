import { NextResponse } from "next/server";
import { updateMessageFeedback } from "@/features/messages/actions/message-actions";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// PATCH /api/messages/[id] - Update message feedback (like/dislike)
export async function PATCH(request: Request, props: RouteParams) {
  try {
    const { id } = await props.params;
    const body = await request.json().catch(() => ({}));
    const { feedback } = body; // 'like', 'dislike', or null

    if (feedback !== undefined && feedback !== null && feedback !== "like" && feedback !== "dislike") {
      return NextResponse.json(
        { success: false, error: "Feedback must be 'like', 'dislike', or null" },
        { status: 400 }
      );
    }

    const updatedMessage = await updateMessageFeedback(id, feedback);

    if (!updatedMessage) {
      return NextResponse.json({ success: false, error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: updatedMessage });
  } catch (error) {
    console.error("Error updating message feedback:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update feedback" },
      { status: 500 }
    );
  }
}
