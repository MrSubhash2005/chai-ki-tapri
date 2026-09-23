import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { getAdminSession } from "@/lib/auth/jwt";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.url || !body.url.trim()) {
      return NextResponse.json(
        { success: false, error: "गाने का लिंक आवश्यक है (Song URL is required)" },
        { status: 400 }
      );
    }

    const saved = await TapriRepository.createSuggestion({
      url: body.url.trim(),
      songName: body.songName?.trim() || "",
      mood: body.mood?.trim() || "all",
      message: body.message?.trim() || "",
    });

    return NextResponse.json(
      {
        success: true,
        message: "आपका पसंदीदा गाना टपरी की लिस्ट में आ गया! धन्यवाद। (Suggestion received)",
        data: saved,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Failed to submit song suggestion" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const items = await TapriRepository.getSuggestions();
    return NextResponse.json({ success: true, count: items.length, suggestions: items });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
