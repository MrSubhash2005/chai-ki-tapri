import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connection";
import { AdminUser } from "@/models/AdminUser";
import {
  comparePassword,
  signToken,
  setAuthCookie,
} from "@/lib/auth/jwt";
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
} from "@/lib/security/rateLimit";
import { sanitizeString } from "@/lib/validation/schemas";
import { TapriRepository } from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);

  try {
    // Rate limit: 10 attempts per 15 minutes per IP
    const rate = checkRateLimit("admin_login", ip, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many login attempts. Please wait ${rate.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const identifier = sanitizeString(
      body.identifier || body.email || body.username,
      150
    ).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: "Username/email and password are required." },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();
    if (!db) {
      return NextResponse.json(
        {
          success: false,
          error: "Database unavailable. Admin authentication requires MongoDB.",
        },
        { status: 503 }
      );
    }

    const user = await AdminUser.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });

    if (!user) {
      await TapriRepository.logActivity({
        action: "ADMIN_LOGIN_FAILED",
        category: "auth",
        actorEmail: identifier,
        details: `Failed login attempt for unknown account: ${identifier}`,
        ip,
        status: "failure",
      });
      return NextResponse.json(
        { success: false, error: "Invalid username/email or password." },
        { status: 401 }
      );
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      await TapriRepository.logActivity({
        action: "ADMIN_LOGIN_FAILED",
        category: "auth",
        actorId: user._id.toString(),
        actorEmail: user.email,
        details: `Failed password attempt for ${user.email}`,
        ip,
        status: "failure",
      });
      return NextResponse.json(
        { success: false, error: "Invalid username/email or password." },
        { status: 401 }
      );
    }

    // Successful login: clear rate limit & update lastLoginAt
    clearRateLimit("admin_login", ip);
    user.lastLoginAt = new Date();
    await user.save();

    const adminPayload = {
      id: user._id.toString(),
      email: user.email,
      username: user.username || user.email.split("@")[0],
      role: user.role,
      name: user.name,
      tokenVersion: typeof user.tokenVersion === "number" ? user.tokenVersion : 0,
    };

    const token = signToken(adminPayload);
    const response = NextResponse.json({
      success: true,
      user: adminPayload,
      message: "स्वागत है टपरी पर! Login successful.",
    });

    setAuthCookie(response, token);

    await TapriRepository.logActivity({
      action: "ADMIN_LOGIN",
      category: "auth",
      actorId: adminPayload.id,
      actorEmail: adminPayload.email,
      details: `Admin ${adminPayload.username} logged in successfully.`,
      ip,
      status: "success",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: "Authentication service error." },
      { status: 500 }
    );
  }
}
