import { NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const moods = await TapriRepository.getMoods(false);
    return NextResponse.json(
      { success: true, count: moods.length, moods },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to load moods" },
      { status: 500 }
    );
  }
}
