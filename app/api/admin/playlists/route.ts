import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { sanitizeSlug, sanitizeString } from "@/lib/validation/schemas";
import { getClientIp } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const playlists = await TapriRepository.getPlaylists(false);
  return NextResponse.json({ success: true, playlists });
}

export async function POST(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const name = sanitizeString(body.name, 100);
    const slug = sanitizeSlug(body.slug || name);

    if (!name || !slug) {
      return NextResponse.json(
        { success: false, error: "Playlist name is required." },
        { status: 400 }
      );
    }

    const created = await TapriRepository.createPlaylist({
      name,
      slug,
      displayNameHindi: sanitizeString(body.displayNameHindi || "", 120),
      description: sanitizeString(body.description || "", 500),
      coverImage: sanitizeString(body.coverImage || "/scenes/main-tapri.jpg", 400),
      songIds: Array.isArray(body.songIds) ? body.songIds : [],
      order: Number(body.order) || 0,
      active: body.active !== undefined ? Boolean(body.active) : true,
      isPublic: body.isPublic !== undefined ? Boolean(body.isPublic) : true,
      featured: Boolean(body.featured),
    });

    await TapriRepository.logActivity({
      action: "PLAYLIST_CREATED",
      category: "playlist",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Created playlist "${created.name}"`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, playlist: created }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to create playlist" },
      { status: 400 }
    );
  }
}
