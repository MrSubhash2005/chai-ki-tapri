import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "tapri_admin_token";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect /admin pages (except /admin/login) at the edge by requiring session cookie presence.
  // Full cryptographic JWT + MongoDB tokenVersion validation happens in Server Components and API routes.
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const token = req.cookies.get(COOKIE_NAME)?.value;
    if (!token) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = NextResponse.next();

  // Security headers
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
