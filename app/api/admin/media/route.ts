import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { saveUploadedImage } from "@/lib/storage";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || undefined;
    const assets = await TapriRepository.getMediaAssets(category);
    return NextResponse.json({ success: true, assets });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to fetch media assets" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const ip = getClientIp(req.headers);
    const rate = checkRateLimit("media_upload", admin.id, 30, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: "Upload rate limit exceeded. Try again shortly." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const category = (formData.get("category") as string) || "general";

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    const stored = await saveUploadedImage(file, category);
    const asset = await TapriRepository.createMediaAsset({
      ...stored,
      uploadedBy: admin.email,
    });

    await TapriRepository.logActivity({
      action: "MEDIA_UPLOADED",
      category: "media",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Uploaded ${stored.category} image "${stored.originalName}" (${Math.round(stored.size / 1024)}KB)`,
      ip,
    });

    return NextResponse.json({ success: true, asset }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Upload failed" },
      { status: 400 }
    );
  }
}
