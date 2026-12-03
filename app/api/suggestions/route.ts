import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { requireAdminSession } from "@/lib/auth/jwt";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { isSafeAssetOrHttpUrl, sanitizeString } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rate = checkRateLimit("public_suggestions", ip, 6, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many suggestions submitted. Please wait shortly." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const url = sanitizeString(body.url, 500);
    if (!url || !isSafeAssetOrHttpUrl(url) || !url.startsWith("http")) {
      return NextResponse.json(
        { success: false, error: "गाने का वैध लिंक आवश्यक है (Valid http/https Song URL is required)" },
        { status: 400 }
      );
    }

    const saved = await TapriRepository.createSuggestion({
      url,
      songName: sanitizeString(body.songName, 150),
      mood: sanitizeString(body.mood, 60) || "all",
      message: sanitizeString(body.message, 500),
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
      { success: false, error: error?.message || "Failed to submit song suggestion" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const { errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const items = await TapriRepository.getSuggestions();
    return NextResponse.json({ success: true, count: items.length, suggestions: items });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to load suggestions" },
      { status: 500 }
    );
  }
}
