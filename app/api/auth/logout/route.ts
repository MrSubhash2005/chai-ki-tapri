import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, getAdminSession } from "@/lib/auth/jwt";
import { TapriRepository } from "@/lib/db/repository";
import { getClientIp } from "@/lib/security/rateLimit";

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  const ip = getClientIp(req.headers);

  if (admin) {
    await TapriRepository.logActivity({
      action: "ADMIN_LOGOUT",
      category: "auth",
      actorId: admin.id,
      actorEmail: admin.email,
      details: `Admin ${admin.username} logged out.`,
      ip,
      status: "success",
    });
  }

  const response = NextResponse.json({
    success: true,
    message: "अलविदा! Successfully logged out.",
  });

  response.cookies.delete(COOKIE_NAME);
  return response;
}
