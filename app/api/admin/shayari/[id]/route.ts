import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { sanitizeSlug, sanitizeString } from "@/lib/validation/schemas";
import { getClientIp } from "@/lib/security/rateLimit";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const patch: any = {};
    if (body.textHindi !== undefined) patch.textHindi = sanitizeString(body.textHindi, 600);
    if (body.textEnglish !== undefined) patch.textEnglish = sanitizeString(body.textEnglish, 600);
    if (body.poet !== undefined) patch.poet = sanitizeString(body.poet, 100) || "— Chai Ki Tapri";
    if (body.moodSlug !== undefined) patch.moodSlug = sanitizeSlug(body.moodSlug) || "all";
    if (body.isDaily !== undefined) patch.isDaily = Boolean(body.isDaily);
    if (body.scheduledDate !== undefined) patch.scheduledDate = sanitizeString(body.scheduledDate, 20);
    if (body.active !== undefined) patch.active = Boolean(body.active);
    if (body.order !== undefined) patch.order = Number(body.order) || 0;

    const updated = await TapriRepository.updateShayari(params.id, patch);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Shayari not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "SHAYARI_UPDATED",
      category: "shayari",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Updated shayari ${params.id}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, shayari: updated });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to update Shayari" },
      { status: 400 }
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

    const ok = await TapriRepository.deleteShayari(params.id);
    if (!ok) {
      return NextResponse.json({ success: false, error: "Shayari not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "SHAYARI_DELETED",
      category: "shayari",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Deleted shayari ${params.id}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to delete Shayari" },
      { status: 500 }
    );
  }
}
