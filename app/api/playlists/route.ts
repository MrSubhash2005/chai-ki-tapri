import { NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const playlists = await TapriRepository.getPlaylists(true);
    return NextResponse.json(
      { success: true, count: playlists.length, playlists },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error) {
    console.error("GET /api/playlists error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load playlists" },
      { status: 500 }
    );
  }
}
