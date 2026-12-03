import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { deleteStoredFile } from "@/lib/storage";
import { getClientIp } from "@/lib/security/rateLimit";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const deleted = await TapriRepository.deleteMediaAsset(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Media asset not found" }, { status: 404 });
    }

    await deleteStoredFile(deleted.url);

    await TapriRepository.logActivity({
      action: "MEDIA_DELETED",
      category: "media",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Deleted media asset "${deleted.originalName}"`,
      ip: getClientIp(req.headers),
    });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to delete media asset" },
      { status: 500 }
    );
  }
}
