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
    if (body.name !== undefined) patch.name = sanitizeString(body.name, 60).toUpperCase();
    if (body.slug !== undefined) patch.slug = sanitizeSlug(body.slug);
    if (body.displayNameHindi !== undefined) patch.displayNameHindi = sanitizeString(body.displayNameHindi, 80);
    if (body.description !== undefined) patch.description = sanitizeString(body.description, 300);
    if (body.icon !== undefined) patch.icon = sanitizeString(body.icon, 250);
    if (body.order !== undefined) patch.order = Number(body.order) || 0;
    if (body.active !== undefined) patch.active = Boolean(body.active);
    if (body.isDefault !== undefined) patch.isDefault = Boolean(body.isDefault);

    const updated = await TapriRepository.updateMood(params.id, patch);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Mood not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "MOOD_UPDATED",
      category: "mood",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Updated mood "${updated.name}"`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, mood: updated });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to update mood" },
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

    const ok = await TapriRepository.deleteMood(params.id);
    if (!ok) {
      return NextResponse.json({ success: false, error: "Mood not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "MOOD_DELETED",
      category: "mood",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Deleted mood ${params.id}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to delete mood" },
      { status: 500 }
    );
  }
}
