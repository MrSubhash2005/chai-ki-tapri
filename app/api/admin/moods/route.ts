import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { sanitizeSlug, sanitizeString } from "@/lib/validation/schemas";
import { getClientIp } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const moods = await TapriRepository.getMoods(true);
  return NextResponse.json({ success: true, moods });
}

export async function POST(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const name = sanitizeString(body.name, 60);
    const slug = sanitizeSlug(body.slug || name);
    const displayNameHindi = sanitizeString(body.displayNameHindi || name, 80);

    if (!name || !slug) {
      return NextResponse.json(
        { success: false, error: "Mood name and valid slug are required." },
        { status: 400 }
      );
    }

    const created = await TapriRepository.createMood({
      name: name.toUpperCase(),
      slug,
      displayNameHindi,
      description: sanitizeString(body.description, 300),
      icon: sanitizeString(body.icon || "Music", 200),
      order: Number(body.order) || 10,
      active: body.active !== undefined ? Boolean(body.active) : true,
      isDefault: Boolean(body.isDefault),
    });

    await TapriRepository.logActivity({
      action: "MOOD_CREATED",
      category: "mood",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Created mood "${created.name}" (${created.slug})`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, mood: created }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to create mood." },
      { status: 400 }
    );
  }
}
