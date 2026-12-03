import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connection";
import { AdminUser } from "@/models/AdminUser";

export const COOKIE_NAME = "tapri_admin_token";

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SECRET environment variable is missing or too short (minimum 16 characters)."
    );
  }
  return secret;
}

export interface AdminPayload {
  id: string;
  email: string;
  username: string;
  role: string;
  name: string;
  tokenVersion: number;
  jti?: string;
}

export function signToken(payload: Omit<AdminPayload, "jti">): string {
  const secret = getAuthSecret();
  return jwt.sign(
    {
      ...payload,
      jti: crypto.randomUUID(),
    },
    secret,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token: string): AdminPayload | null {
  try {
    const secret = getAuthSecret();
    return jwt.verify(token, secret) as AdminPayload;
  } catch {
    return null;
  }
}

export async function hashPassword(plain: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plain, salt);
}

export async function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function getAdminSession(): Promise<AdminPayload | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verifyToken(token);
    if (!payload || !payload.id) return null;

    const db = await connectToDatabase();
    if (!db) return null;

    const user = await AdminUser.findById(payload.id).lean();
    if (!user) return null;

    const currentVersion = typeof user.tokenVersion === "number" ? user.tokenVersion : 0;
    const tokenVersion = typeof payload.tokenVersion === "number" ? payload.tokenVersion : 0;
    if (currentVersion !== tokenVersion) {
      return null;
    }

    return {
      id: user._id.toString(),
      email: user.email,
      username: user.username || user.email.split("@")[0],
      role: user.role,
      name: user.name,
      tokenVersion: currentVersion,
      jti: payload.jti,
    };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<
  { admin: AdminPayload; errorResponse: null } | { admin: null; errorResponse: NextResponse }
> {
  const admin = await getAdminSession();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { success: false, error: "Unauthorized. Please log in as administrator." },
        { status: 401 }
      ),
    };
  }
  return { admin, errorResponse: null };
}

export function setAuthCookie(response: NextResponse, token: string): void {
  // Delete any stale cookie first to prevent session fixation
  response.cookies.delete(COOKIE_NAME);
  response.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}
