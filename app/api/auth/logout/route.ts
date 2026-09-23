import { NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/auth/jwt";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "अलविदा! Successfully logged out.",
  });

  response.cookies.delete(COOKIE_NAME);
  return response;
}
