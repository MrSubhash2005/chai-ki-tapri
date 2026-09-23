import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { getAdminSession } from "@/lib/auth/jwt";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.message || body.message.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "कृपया अपना संदेश लिखें (Message is required)" },
        { status: 400 }
      );
    }

    if (body.message.length > 1000) {
      return NextResponse.json(
        { success: false, error: "संदेश बहुत लंबा है (Message too long, max 1000 chars)" },
        { status: 400 }
      );
    }

    const saved = await TapriRepository.createFeedback({
      name: body.name?.slice(0, 100) || "टपरी यार",
      email: body.email?.slice(0, 150) || "",
      rating: Number(body.rating) || 5,
      message: body.message.trim(),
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
      { success: false, error: "Failed to submit feedback" },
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

    const items = await TapriRepository.getFeedback();
    return NextResponse.json({ success: true, count: items.length, feedback: items });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
