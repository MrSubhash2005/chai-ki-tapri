import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connection";
import { AdminUser } from "@/models/AdminUser";
import { comparePassword, signToken, COOKIE_NAME } from "@/lib/auth/jwt";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    let adminPayload = null;

    const db = await connectToDatabase();
    if (db) {
      const user = await AdminUser.findOne({ email: cleanEmail });
      if (user) {
        const isValid = await comparePassword(password, user.passwordHash);
        if (isValid) {
          adminPayload = {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
            name: user.name,
          };
        }
      }
    } else {
      // In-memory demo fallback credentials
      const defaultEmail = (process.env.ADMIN_EMAIL || "admin@chaikitapri.in").toLowerCase();
      const defaultPass = process.env.ADMIN_PASSWORD || "Tapri@2026";

      if (cleanEmail === defaultEmail && password === defaultPass) {
        adminPayload = {
          id: "admin-demo-id",
          email: defaultEmail,
          role: "superadmin",
          name: "Tapri Admin (Demo)",
        };
      }
    }

    if (!adminPayload) {
      return NextResponse.json(
        { error: "गलत ईमेल या पासवर्ड (Invalid credentials)" },
        { status: 401 }
      );
    }

    const token = signToken(adminPayload);
    const response = NextResponse.json({
      success: true,
      user: adminPayload,
      message: "स्वागत है टपरी पर! Login successful.",
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
