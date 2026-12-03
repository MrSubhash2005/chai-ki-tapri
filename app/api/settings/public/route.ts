import { NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await TapriRepository.getSettings();
    return NextResponse.json(
      {
        success: true,
        settings: {
          siteName: settings.siteName,
          tagline: settings.tagline,
          welcomeMessage: settings.welcomeMessage,
          branding: settings.branding,
          seo: settings.seo,
          developer: settings.developer,
          socialLinks: settings.socialLinks,
          general: settings.general,
          audioDefaults: settings.audioDefaults,
        },
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (error) {
    console.error("GET /api/settings/public error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load site settings." },
      { status: 500 }
    );
  }
}
