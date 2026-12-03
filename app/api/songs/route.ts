import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { requireAdminSession } from "@/lib/auth/jwt";
import { validateSongInput, sanitizeString } from "@/lib/validation/schemas";
import { getClientIp } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mood = searchParams.get("mood") || undefined;
    const sceneId = searchParams.get("sceneId") || undefined;
    const playlistId = searchParams.get("playlistId") || undefined;
    const search = searchParams.get("search") || undefined;
    const requestedStatus = searchParams.get("status") || "active";

    // Only authenticated admins can query non-active songs
    if (requestedStatus !== "active") {
      const { errorResponse } = await requireAdminSession();
      if (errorResponse) return errorResponse;
    }

    const songs = await TapriRepository.getSongs({
      mood,
      sceneId,
      playlistId,
      search,
      status: requestedStatus,
    });
    return NextResponse.json(
      { success: true, count: songs.length, songs },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error) {
    console.error("GET /api/songs error:", error);
    return NextResponse.json(
      { success: false, error: "टपरी का कनेक्शन थोड़ी देर के लिए गया है ☕" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const validation = validateSongInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const cleanSong = {
      title: sanitizeString(body.title, 200),
      artist: sanitizeString(body.artist, 200),
      album: sanitizeString(body.album, 200),
      language: sanitizeString(body.language || "Hindi", 60),
      year: body.year ? Number(body.year) : undefined,
      era: sanitizeString(body.era || "90s", 40),
      duration: Number(body.duration) || 0,
      sourceType: ["youtube", "spotify", "audio"].includes(body.sourceType)
        ? body.sourceType
        : "youtube",
      sourceUrl: sanitizeString(body.sourceUrl, 500),
      sourceId: sanitizeString(body.sourceId, 120),
      thumbnailUrl: sanitizeString(body.thumbnailUrl, 500),
      artworkUrl: sanitizeString(body.artworkUrl || body.thumbnailUrl, 500),
      moods: Array.isArray(body.moods) && body.moods.length > 0 ? body.moods : ["all"],
      sceneId: sanitizeString(body.sceneId || "main-tapri", 80),
      playlistIds: Array.isArray(body.playlistIds) ? body.playlistIds : [],
      tags: Array.isArray(body.tags) ? body.tags.map((t: unknown) => sanitizeString(t, 50)).filter(Boolean) : [],
      energy: ["low", "medium", "high"].includes(body.energy) ? body.energy : "low",
      status: ["active", "draft", "archived"].includes(body.status) ? body.status : "active",
      featured: Boolean(body.featured),
      order: Number(body.order) || 0,
    };

    const created = await TapriRepository.createSong(cleanSong);

    await TapriRepository.logActivity({
      action: "SONG_CREATED",
      category: "song",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Added song "${created.title}" by ${created.artist}`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json(
      {
        success: true,
        message: "गाना टपरी पर सफलतापूर्वक जुड़ गया! (Song added successfully)",
        song: created,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/songs error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to add song." },
      { status: 500 }
    );
  }
}
