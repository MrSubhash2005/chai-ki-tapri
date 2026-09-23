import { NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";

export async function GET() {
  try {
    const moods = await TapriRepository.getMoods();
    return NextResponse.json({ success: true, count: moods.length, moods });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Failed to load moods" },
      { status: 500 }
    );
  }
}
