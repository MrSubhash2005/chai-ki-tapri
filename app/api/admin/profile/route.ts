import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession, signToken, setAuthCookie } from "@/lib/auth/jwt";
import { connectToDatabase } from "@/lib/db/connection";
import { AdminUser } from "@/models/AdminUser";
import {
  isValidEmail,
  isValidUsername,
  sanitizeString,
} from "@/lib/validation/schemas";
import { TapriRepository } from "@/lib/db/repository";
import { getClientIp } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const { admin, errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  await connectToDatabase();
  const user = await AdminUser.findById(admin.id).select("-passwordHash").lean();
  if (!user) {
    return NextResponse.json({ success: false, error: "Admin not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, profile: user });
}

export async function PUT(req: NextRequest) {
  try {
    const { admin, errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const body = await req.json();

    const name = sanitizeString(body.name, 80);
    const username = sanitizeString(body.username, 32).toLowerCase();
    const email = sanitizeString(body.email, 150).toLowerCase();
    const bio = sanitizeString(body.bio || "", 400);
    const avatarUrl = sanitizeString(body.avatarUrl || "", 400);

    if (!name || !isValidUsername(username) || !isValidEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          error: "Valid name, username (3-32 chars), and email are required.",
        },
        { status: 400 }
      );
    }

    // Check uniqueness
    const conflict = await AdminUser.findOne({
      _id: { $ne: admin.id },
      $or: [{ email }, { username }],
    });
    if (conflict) {
      return NextResponse.json(
        { success: false, error: "Username or email is already in use." },
        { status: 409 }
      );
    }

    const updated = await AdminUser.findByIdAndUpdate(
      admin.id,
      { $set: { name, username, email, bio, avatarUrl } },
      { new: true }
    ).select("-passwordHash");

    if (!updated) {
      return NextResponse.json({ success: false, error: "Admin not found" }, { status: 404 });
    }

    // Refresh cookie payload with updated username/email/name
    const newToken = signToken({
      id: updated._id.toString(),
      email: updated.email,
      username: updated.username,
      role: updated.role,
      name: updated.name,
      tokenVersion: updated.tokenVersion || 0,
    });

    const response = NextResponse.json({
      success: true,
      profile: updated,
      message: "Admin profile updated.",
    });
    setAuthCookie(response, newToken);

    await TapriRepository.logActivity({
      action: "ADMIN_PROFILE_UPDATED",
      category: "profile",
      actorId: admin.id,
      actorEmail: updated.email,
      details: `Updated admin profile (${updated.username})`,
      ip: getClientIp(req.headers),
    });

    return response;
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to update profile" },
      { status: 500 }
    );
  }
}
