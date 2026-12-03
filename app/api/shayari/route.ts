import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mood = searchParams.get("mood") || undefined;
    const random = searchParams.get("random") === "true";

    if (random) {
      const single = await TapriRepository.getRandomShayari(mood);
      return NextResponse.json(
        { success: true, shayari: single },
        { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
      );
    }

    const list = await TapriRepository.getShayari(mood, false);
    return NextResponse.json(
      { success: true, count: list.length, shayari: list },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch shayari" },
      { status: 500 }
    );
  }
}
