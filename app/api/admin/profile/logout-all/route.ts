import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession, COOKIE_NAME } from "@/lib/auth/jwt";
import { connectToDatabase } from "@/lib/db/connection";
import { AdminUser } from "@/models/AdminUser";
import { TapriRepository } from "@/lib/db/repository";
import { getClientIp } from "@/lib/security/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    await AdminUser.findByIdAndUpdate(admin.id, {
      $inc: { tokenVersion: 1 },
    });

    await TapriRepository.logActivity({
      action: "LOGOUT_ALL_SESSIONS",
      category: "auth",
      actorId: admin.id,
      actorEmail: admin.email,
      details: "Admin revoked all active sessions.",
      ip: getClientIp(req.headers),
      status: "warning",
    });

    const response = NextResponse.json({
      success: true,
      message: "All active sessions have been logged out.",
    });
    response.cookies.delete(COOKIE_NAME);
    return response;
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to revoke sessions" },
      { status: 500 }
    );
  }
}
