import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import {
  isSafeAssetOrHttpUrl,
  isValidHexColor,
  sanitizeString,
} from "@/lib/validation/schemas";
import { getClientIp } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const settings = await TapriRepository.getSettings();
    return NextResponse.json({ success: true, settings });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const patch: any = {};

    if (body.siteName !== undefined) patch.siteName = sanitizeString(body.siteName, 100);
    if (body.tagline !== undefined) patch.tagline = sanitizeString(body.tagline, 200);
    if (body.welcomeMessage !== undefined) patch.welcomeMessage = sanitizeString(body.welcomeMessage, 200);

    if (body.branding && typeof body.branding === "object") {
      const b = body.branding;
      const urlFields = ["logoUrl", "mobileLogoUrl", "faviconUrl", "footerLogoUrl", "backgroundArtworkUrl"];
      for (const f of urlFields) {
        if (b[f] !== undefined && !isSafeAssetOrHttpUrl(b[f])) {
          return NextResponse.json(
            { success: false, error: `Invalid URL in branding.${f}` },
            { status: 400 }
          );
        }
      }
      if (b.primaryColor && !isValidHexColor(b.primaryColor)) {
        return NextResponse.json(
          { success: false, error: "Primary color must be a valid hex color (e.g. #F59E0B)." },
          { status: 400 }
        );
      }
      if (b.secondaryColor && !isValidHexColor(b.secondaryColor)) {
        return NextResponse.json(
          { success: false, error: "Secondary color must be a valid hex color (e.g. #C68B59)." },
          { status: 400 }
        );
      }
      patch.branding = {
        ...(b.logoUrl !== undefined && { logoUrl: sanitizeString(b.logoUrl, 400) }),
        ...(b.mobileLogoUrl !== undefined && { mobileLogoUrl: sanitizeString(b.mobileLogoUrl, 400) }),
        ...(b.faviconUrl !== undefined && { faviconUrl: sanitizeString(b.faviconUrl, 400) }),
        ...(b.footerLogoUrl !== undefined && { footerLogoUrl: sanitizeString(b.footerLogoUrl, 400) }),
        ...(b.footerText !== undefined && { footerText: sanitizeString(b.footerText, 300) }),
        ...(b.primaryColor !== undefined && { primaryColor: b.primaryColor }),
        ...(b.secondaryColor !== undefined && { secondaryColor: b.secondaryColor }),
        ...(b.backgroundArtworkUrl !== undefined && { backgroundArtworkUrl: sanitizeString(b.backgroundArtworkUrl, 400) }),
      };
    }

    if (body.seo && typeof body.seo === "object") {
      patch.seo = {
        ...(body.seo.title !== undefined && { title: sanitizeString(body.seo.title, 160) }),
        ...(body.seo.description !== undefined && { description: sanitizeString(body.seo.description, 400) }),
        ...(body.seo.ogImageUrl !== undefined && { ogImageUrl: sanitizeString(body.seo.ogImageUrl, 400) }),
      };
    }

    if (body.developer && typeof body.developer === "object") {
      const d = body.developer;
      patch.developer = {
        ...(d.name !== undefined && { name: sanitizeString(d.name, 100) }),
        ...(d.role !== undefined && { role: sanitizeString(d.role, 140) }),
        ...(d.bio !== undefined && { bio: sanitizeString(d.bio, 500) }),
        ...(d.avatarUrl !== undefined && { avatarUrl: sanitizeString(d.avatarUrl, 400) }),
        ...(d.github !== undefined && { github: sanitizeString(d.github, 300) }),
        ...(d.linkedin !== undefined && { linkedin: sanitizeString(d.linkedin, 300) }),
        ...(d.email !== undefined && { email: sanitizeString(d.email, 150) }),
        ...(d.portfolio !== undefined && { portfolio: sanitizeString(d.portfolio, 300) }),
      };
    }

    if (body.socialLinks && typeof body.socialLinks === "object") {
      const s = body.socialLinks;
      patch.socialLinks = {
        ...(s.instagram !== undefined && { instagram: sanitizeString(s.instagram, 300) }),
        ...(s.youtube !== undefined && { youtube: sanitizeString(s.youtube, 300) }),
        ...(s.twitter !== undefined && { twitter: sanitizeString(s.twitter, 300) }),
        ...(s.spotify !== undefined && { spotify: sanitizeString(s.spotify, 300) }),
        ...(s.contactEmail !== undefined && { contactEmail: sanitizeString(s.contactEmail, 150) }),
        ...(s.contactPhone !== undefined && { contactPhone: sanitizeString(s.contactPhone, 40) }),
      };
    }

    if (body.general && typeof body.general === "object") {
      const g = body.general;
      patch.general = {
        ...(g.maintenanceMode !== undefined && { maintenanceMode: Boolean(g.maintenanceMode) }),
        ...(g.maintenanceMessage !== undefined && { maintenanceMessage: sanitizeString(g.maintenanceMessage, 300) }),
        ...(g.featuredTitle !== undefined && { featuredTitle: sanitizeString(g.featuredTitle, 120) }),
        ...(g.showFeaturedPlaylist !== undefined && { showFeaturedPlaylist: Boolean(g.showFeaturedPlaylist) }),
        ...(g.defaultScene !== undefined && { defaultScene: sanitizeString(g.defaultScene, 80) }),
        ...(g.defaultMood !== undefined && { defaultMood: sanitizeString(g.defaultMood, 80) }),
      };
    }

    if (body.audioDefaults && typeof body.audioDefaults === "object") {
      const a = body.audioDefaults;
      patch.audioDefaults = {
        ...(a.musicVolume !== undefined && { musicVolume: Math.max(0, Math.min(100, Number(a.musicVolume))) }),
        ...(a.ambientVolume !== undefined && { ambientVolume: Math.max(0, Math.min(100, Number(a.ambientVolume))) }),
        ...(a.autoPlayPrompt !== undefined && { autoPlayPrompt: Boolean(a.autoPlayPrompt) }),
      };
    }

    const updated = await TapriRepository.updateSettings(patch);

    await TapriRepository.logActivity({
      action: body.branding ? "BRANDING_UPDATED" : "SETTINGS_UPDATED",
      category: body.branding ? "branding" : "settings",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Updated ${Object.keys(patch).join(", ")} configuration.`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({
      success: true,
      message: "Settings saved to MongoDB successfully!",
      settings: updated,
    });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to update settings" },
      { status: 500 }
    );
  }
}
