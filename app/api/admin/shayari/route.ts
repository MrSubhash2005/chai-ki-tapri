import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { sanitizeSlug, sanitizeString } from "@/lib/validation/schemas";
import { getClientIp } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const shayari = await TapriRepository.getShayari(undefined, true);
  return NextResponse.json({ success: true, shayari });
}

export async function POST(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const textHindi = sanitizeString(body.textHindi, 600);
    if (!textHindi) {
      return NextResponse.json(
        { success: false, error: "Shayari text in Hindi is required." },
        { status: 400 }
      );
    }

    const isAi = Boolean(body.isAiGenerated);
    let poet = sanitizeString(body.poet, 100);
    if (!poet) {
      poet = isAi ? "— Chai Ki Tapri AI" : "— Chai Ki Tapri";
    }

    const created = await TapriRepository.createShayari({
      textHindi,
      textEnglish: sanitizeString(body.textEnglish || "", 600),
      poet,
      moodSlug: sanitizeSlug(body.moodSlug || "all") || "all",
      isDaily: Boolean(body.isDaily),
      scheduledDate: sanitizeString(body.scheduledDate || "", 20),
      isAiGenerated: isAi,
      active: body.active !== undefined ? Boolean(body.active) : true,
      order: Number(body.order) || 0,
    });

    await TapriRepository.logActivity({
      action: "SHAYARI_CREATED",
      category: "shayari",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Added shayari for mood "${created.moodSlug}"`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, shayari: created }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to create Shayari" },
      { status: 400 }
    );
  }
}
