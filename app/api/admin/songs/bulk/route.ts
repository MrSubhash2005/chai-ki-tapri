import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { sanitizeSlug } from "@/lib/validation/schemas";
import { getClientIp } from "@/lib/security/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const ids = Array.isArray(body.ids) ? body.ids.filter((id: unknown) => typeof id === "string") : [];
    const action = body.action;
    const moodSlug = body.moodSlug ? sanitizeSlug(body.moodSlug) : undefined;

    if (ids.length === 0) {
      return NextResponse.json(
        { success: false, error: "Select at least one song." },
        { status: 400 }
      );
    }

    if (!["activate", "draft", "archive", "delete", "assignMood"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "Invalid bulk action." },
        { status: 400 }
      );
    }

    const result = await TapriRepository.bulkUpdateSongs(ids, action, moodSlug);

    await TapriRepository.logActivity({
      action: `SONG_BULK_${action.toUpperCase()}`,
      category: "song",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Bulk ${action} on ${ids.length} song(s) (affected: ${result.modifiedCount})`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({
      success: true,
      modifiedCount: result.modifiedCount,
      message: `Bulk action '${action}' completed on ${result.modifiedCount} song(s).`,
    });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Bulk update failed." },
      { status: 500 }
    );
  }
}
