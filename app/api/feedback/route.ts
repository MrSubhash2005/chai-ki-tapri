import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { requireAdminSession } from "@/lib/auth/jwt";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { isValidEmail, sanitizeString } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rate = checkRateLimit("public_feedback", ip, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many submissions. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const message = sanitizeString(body.message, 1000);
    const name = sanitizeString(body.name, 100) || "टपरी यार";
    const email = sanitizeString(body.email, 150);
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));

    if (!message) {
      return NextResponse.json(
        { success: false, error: "कृपया अपना संदेश लिखें (Message is required)" },
        { status: 400 }
      );
    }

    if (email && !isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: "Invalid email address format." },
        { status: 400 }
      );
    }

    const saved = await TapriRepository.createFeedback({
      name,
      email,
      rating,
      message,
    });

    return NextResponse.json(
      {
        success: true,
        message: "चाय पर आपकी बात हमें मिल गई! शुक्रिया। (Feedback received!)",
        data: saved,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to submit feedback" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const { errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const items = await TapriRepository.getFeedback();
    return NextResponse.json({ success: true, count: items.length, feedback: items });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to fetch feedback" },
      { status: 500 }
    );
  }
}
