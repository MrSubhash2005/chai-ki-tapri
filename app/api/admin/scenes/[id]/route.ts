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
    if (body.name !== undefined) patch.name = sanitizeString(body.name, 80);
    if (body.slug !== undefined) patch.slug = sanitizeSlug(body.slug);
    if (body.displayNameHindi !== undefined) patch.displayNameHindi = sanitizeString(body.displayNameHindi, 100);
    if (body.description !== undefined) patch.description = sanitizeString(body.description, 300);
    if (body.backgroundImage !== undefined) patch.backgroundImage = sanitizeString(body.backgroundImage, 400);
    if (body.lighting !== undefined) patch.lighting = body.lighting;
    if (body.rain !== undefined) patch.rain = body.rain;
    if (body.steam !== undefined) patch.steam = body.steam;
    if (body.ambientSounds !== undefined) patch.ambientSounds = body.ambientSounds;
    if (body.defaultMood !== undefined) patch.defaultMood = sanitizeSlug(body.defaultMood) || "all";
    if (body.timeSlotSuggestion !== undefined) patch.timeSlotSuggestion = body.timeSlotSuggestion;
    if (body.active !== undefined) patch.active = Boolean(body.active);
    if (body.order !== undefined) patch.order = Number(body.order) || 0;

    const updated = await TapriRepository.updateScene(params.id, patch);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Scene not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "SCENE_UPDATED",
      category: "scene",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Updated scene "${updated.name}"`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, scene: updated });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to update scene" },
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

    const ok = await TapriRepository.deleteScene(params.id);
    if (!ok) {
      return NextResponse.json({ success: false, error: "Scene not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "SCENE_DELETED",
      category: "scene",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Deleted scene ${params.id}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to delete scene" },
      { status: 500 }
    );
  }
}
