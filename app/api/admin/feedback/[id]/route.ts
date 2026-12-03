import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { getClientIp } from "@/lib/security/rateLimit";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const { status } = await req.json();
    if (!["unread", "reviewed", "archived"].includes(status)) {
      return NextResponse.json({ success: false, error: "Invalid status" }, { status: 400 });
    }

    const updated = await TapriRepository.updateFeedback(params.id, { status });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Feedback not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "FEEDBACK_MODERATED",
      category: "moderation",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Marked feedback ${params.id} as ${status}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, feedback: updated });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to update feedback" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const ok = await TapriRepository.deleteFeedback(params.id);
    if (!ok) {
      return NextResponse.json({ success: false, error: "Feedback not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "FEEDBACK_DELETED",
      category: "moderation",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Deleted feedback ${params.id}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to delete feedback" },
      { status: 500 }
    );
  }
}
