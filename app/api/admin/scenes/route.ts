import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { sanitizeSlug, sanitizeString } from "@/lib/validation/schemas";
import { getClientIp } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const scenes = await TapriRepository.getScenes(true);
  return NextResponse.json({ success: true, scenes });
}

export async function POST(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const name = sanitizeString(body.name, 80);
    const slug = sanitizeSlug(body.slug || name);
    const displayNameHindi = sanitizeString(body.displayNameHindi || name, 100);
    const backgroundImage = sanitizeString(body.backgroundImage || "/scenes/main-tapri.jpg", 400);

    if (!name || !slug) {
      return NextResponse.json(
        { success: false, error: "Scene name and slug are required." },
        { status: 400 }
      );
    }

    const created = await TapriRepository.createScene({
      name,
      slug,
      displayNameHindi,
      description: sanitizeString(body.description || "", 300),
      backgroundImage,
      lighting: body.lighting || {
        ambient: "rgba(18, 10, 6, 0.45)",
        bulbColor: "#FFB03A",
        glowRadius: 55,
        dimOpacity: 0.35,
      },
      rain: body.rain || { enabled: false, defaultIntensity: "off" },
      steam: body.steam || { enabled: true, density: 1.2 },
      ambientSounds: Array.isArray(body.ambientSounds) ? body.ambientSounds : [],
      defaultMood: sanitizeSlug(body.defaultMood || "all") || "all",
      timeSlotSuggestion: body.timeSlotSuggestion || "evening",
      active: body.active !== undefined ? Boolean(body.active) : true,
      order: Number(body.order) || 10,
    });

    await TapriRepository.logActivity({
      action: "SCENE_CREATED",
      category: "scene",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Created scene "${created.name}" (${created.slug})`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true, scene: created }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to create scene" },
      { status: 400 }
    );
  }
}
