import { NextRequest, NextResponse } from "next/server";
import {
  requireAdminSession,
  comparePassword,
  hashPassword,
  signToken,
  setAuthCookie,
} from "@/lib/auth/jwt";
import { connectToDatabase } from "@/lib/db/connection";
import { AdminUser } from "@/models/AdminUser";
import { validatePasswordStrength } from "@/lib/validation/schemas";
import { TapriRepository } from "@/lib/db/repository";
import { getClientIp } from "@/lib/security/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const { currentPassword, newPassword } = await req.json();
    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return NextResponse.json(
        { success: false, error: strength.error },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const user = await AdminUser.findById(admin.id);
    if (!user) {
      return NextResponse.json({ success: false, error: "Admin user not found" }, { status: 404 });
    }

    const matches = await comparePassword(currentPassword, user.passwordHash);
    if (!matches) {
      await TapriRepository.logActivity({
        action: "PASSWORD_CHANGE_FAILED",
        category: "profile",
        actorId: admin.id,
        actorEmail: admin.email,
        details: "Incorrect current password supplied during password change.",
        ip: getClientIp(req.headers),
        status: "failure",
      });
      return NextResponse.json(
        { success: false, error: "Current password is incorrect." },
        { status: 403 }
      );
    }

    user.passwordHash = await hashPassword(newPassword);
    user.tokenVersion = (user.tokenVersion || 0) + 1; // Invalidate all previous sessions
    user.passwordChangedAt = new Date();
    await user.save();

    // Issue fresh rotated token for current session
    const newToken = signToken({
      id: user._id.toString(),
      email: user.email,
      username: user.username,
      role: user.role,
      name: user.name,
      tokenVersion: user.tokenVersion,
    });

    const response = NextResponse.json({
      success: true,
      message: "Password changed successfully. Previous sessions have been invalidated.",
    });
    setAuthCookie(response, newToken);

    await TapriRepository.logActivity({
      action: "PASSWORD_CHANGED",
      category: "profile",
      actorId: admin.id,
      actorEmail: admin.email,
      details: "Admin password updated and prior sessions revoked.",
      ip: getClientIp(req.headers),
    });

    return response;
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to change password" },
      { status: 500 }
    );
  }
}
