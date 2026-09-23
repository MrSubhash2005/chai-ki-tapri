import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { getAdminSession } from "@/lib/auth/jwt";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mood = searchParams.get("mood") || undefined;
    const sceneId = searchParams.get("sceneId") || undefined;
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || "active";

    const songs = await TapriRepository.getSongs({ mood, sceneId, search, status });
    return NextResponse.json({ success: true, count: songs.length, songs });
  } catch (error: any) {
    console.error("GET /api/songs error:", error);
    return NextResponse.json(
      { success: false, error: "टपरी का कनेक्शन थोड़ी देर के लिए गया है ☕" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin session required." },
        { status: 401 }
      );
    }

    const body = await req.json();
    if (!body.title || !body.artist || !body.sourceUrl || !body.sourceId) {
      return NextResponse.json(
        { success: false, error: "Title, artist, and valid source are required." },
        { status: 400 }
      );
    }

    const created = await TapriRepository.createSong(body);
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
      { success: false, error: "Failed to add song." },
      { status: 500 }
    );
  }
}
