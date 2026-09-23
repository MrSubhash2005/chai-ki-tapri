import { NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";

export async function GET() {
  try {
    const scenes = await TapriRepository.getScenes();
    return NextResponse.json({ success: true, count: scenes.length, scenes });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Failed to load scenes" },
      { status: 500 }
    );
  }
}
