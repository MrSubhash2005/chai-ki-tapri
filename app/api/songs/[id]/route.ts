import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { requireAdminSession } from "@/lib/auth/jwt";
import { sanitizeString } from "@/lib/validation/schemas";
import { getClientIp } from "@/lib/security/rateLimit";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const song = await TapriRepository.getSongById(params.id);
    if (!song) {
      return NextResponse.json({ success: false, error: "Song not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, song });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch song" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const updatePatch: any = {};

    if (body.title !== undefined) updatePatch.title = sanitizeString(body.title, 200);
    if (body.artist !== undefined) updatePatch.artist = sanitizeString(body.artist, 200);
    if (body.album !== undefined) updatePatch.album = sanitizeString(body.album, 200);
    if (body.language !== undefined) updatePatch.language = sanitizeString(body.language, 60);
    if (body.year !== undefined) updatePatch.year = body.year ? Number(body.year) : undefined;
    if (body.era !== undefined) updatePatch.era = sanitizeString(body.era, 40);
    if (body.duration !== undefined) updatePatch.duration = Number(body.duration) || 0;
    if (body.sourceUrl !== undefined) updatePatch.sourceUrl = sanitizeString(body.sourceUrl, 500);
    if (body.sourceId !== undefined) updatePatch.sourceId = sanitizeString(body.sourceId, 120);
    if (body.sourceType !== undefined && ["youtube", "spotify", "audio"].includes(body.sourceType)) {
      updatePatch.sourceType = body.sourceType;
    }
    if (body.thumbnailUrl !== undefined) updatePatch.thumbnailUrl = sanitizeString(body.thumbnailUrl, 500);
    if (body.artworkUrl !== undefined) updatePatch.artworkUrl = sanitizeString(body.artworkUrl, 500);
    if (Array.isArray(body.moods)) updatePatch.moods = body.moods;
    if (body.sceneId !== undefined) updatePatch.sceneId = sanitizeString(body.sceneId, 80);
    if (Array.isArray(body.playlistIds)) updatePatch.playlistIds = body.playlistIds;
    if (Array.isArray(body.tags)) updatePatch.tags = body.tags;
    if (body.energy !== undefined && ["low", "medium", "high"].includes(body.energy)) {
      updatePatch.energy = body.energy;
    }
    if (body.status !== undefined && ["active", "draft", "archived"].includes(body.status)) {
      updatePatch.status = body.status;
    }
    if (body.featured !== undefined) updatePatch.featured = Boolean(body.featured);
    if (body.order !== undefined) updatePatch.order = Number(body.order) || 0;

    const updated = await TapriRepository.updateSong(params.id, updatePatch);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Song not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "SONG_UPDATED",
      category: "song",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Updated song "${updated.title}"`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({
      success: true,
      message: "Song updated successfully",
      song: updated,
    });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to update song" },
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

    const existing = await TapriRepository.getSongById(params.id);
    const ok = await TapriRepository.deleteSong(params.id);
    if (!ok) {
      return NextResponse.json({ success: false, error: "Song not found" }, { status: 404 });
    }

    await TapriRepository.logActivity({
      action: "SONG_DELETED",
      category: "song",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Deleted song "${existing?.title || params.id}"`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, message: "Song deleted successfully" });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to delete song" },
      { status: 500 }
    );
  }
}
