import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mood = searchParams.get("mood") || undefined;
    const random = searchParams.get("random") === "true";

    if (random) {
      const single = await TapriRepository.getRandomShayari(mood);
      return NextResponse.json({ success: true, shayari: single });
    }

    const list = await TapriRepository.getShayari(mood);
    return NextResponse.json({ success: true, count: list.length, shayari: list });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch shayari" },
      { status: 500 }
    );
  }
}
