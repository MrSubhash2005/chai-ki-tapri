# 🛡️ Security Architecture — CHAI KI TAPRI

## 1. Secrets Management
- All secrets (`MONGODB_URI`, `AUTH_SECRET`, `GEMINI_API_KEY`, `OPENAI_API_KEY`) live exclusively in environment variables on the server.
- No hardcoded passwords, secret fallbacks, or demo auth bypasses exist in client or server code.

## 2. Authentication & Session Protection
- Passwords hashed with `bcryptjs` (12 salt rounds) and validated for complexity (min 8 chars, upper, lower, digit).
- Sessions use JWTs stored in `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies (`tapri_admin_token`).
- Every admin API route enforces `requireAdminSession()`, which verifies both JWT signature and `AdminUser.tokenVersion` in MongoDB.
- Password changes and "Logout All Sessions" increment `tokenVersion`, immediately revoking prior sessions.
- Fresh cookies clear any previous cookie first to prevent session fixation.

## 3. Edge & API Protection
- `middleware.ts` redirects unauthenticated requests on `/admin` to `/admin/login` and sets `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- Rate limiting (`lib/security/rateLimit.ts`) protects login (`429 Too Many Requests`), media uploads, feedback, and song suggestions.
- File uploads (`lib/storage/index.ts`) validate MIME type, magic bytes (PNG/JPEG), and size (max 5MB), and serve files via path-traversal-protected `/api/uploads/[...path]`.
- All API inputs are sanitized and validated via `lib/validation/schemas.ts`.
