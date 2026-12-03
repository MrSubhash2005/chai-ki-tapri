import { NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const scenes = await TapriRepository.getScenes(false);
    return NextResponse.json(
      { success: true, count: scenes.length, scenes },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to load scenes" },
      { status: 500 }
    );
  }
}
