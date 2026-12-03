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
    if (!["pending", "approved", "rejected"].includes(status)) {
      return NextResponse.json({ success: false, error: "Invalid status" }, { status: 400 });
    }

    const updated = await TapriRepository.updateSuggestion(params.id, { status });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Suggestion not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "SUGGESTION_MODERATED",
      category: "moderation",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Marked suggestion ${params.id} as ${status}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, suggestion: updated });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to update suggestion" },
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

    const ok = await TapriRepository.deleteSuggestion(params.id);
    if (!ok) {
      return NextResponse.json({ success: false, error: "Suggestion not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "SUGGESTION_DELETED",
      category: "moderation",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Deleted suggestion ${params.id}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to delete suggestion" },
      { status: 500 }
    );
  }
}
