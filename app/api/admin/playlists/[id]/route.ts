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
    if (body.name !== undefined) patch.name = sanitizeString(body.name, 100);
    if (body.slug !== undefined) patch.slug = sanitizeSlug(body.slug);
    if (body.displayNameHindi !== undefined) patch.displayNameHindi = sanitizeString(body.displayNameHindi, 120);
    if (body.description !== undefined) patch.description = sanitizeString(body.description, 500);
    if (body.coverImage !== undefined) patch.coverImage = sanitizeString(body.coverImage, 400);
    if (Array.isArray(body.songIds)) patch.songIds = body.songIds;
    if (body.order !== undefined) patch.order = Number(body.order) || 0;
    if (body.active !== undefined) patch.active = Boolean(body.active);
    if (body.isPublic !== undefined) patch.isPublic = Boolean(body.isPublic);
    if (body.featured !== undefined) patch.featured = Boolean(body.featured);

    const updated = await TapriRepository.updatePlaylist(params.id, patch);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Playlist not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "PLAYLIST_UPDATED",
      category: "playlist",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Updated playlist "${updated.name}"`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, playlist: updated });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to update playlist" },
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

    const ok = await TapriRepository.deletePlaylist(params.id);
    if (!ok) {
      return NextResponse.json({ success: false, error: "Playlist not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "PLAYLIST_DELETED",
      category: "playlist",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Deleted playlist ${params.id}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to delete playlist" },
      { status: 500 }
    );
  }
}
